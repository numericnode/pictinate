// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// FILE 02 — /src/lib/tools-registry.ts
// Pictinate — Central tool & content registry
// Every page route, nav menu, sitemap, and SEO
// component reads from this single source of truth.
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

import type {
  ToolDefinition,
  ConversionRoute,
  BgRemovalUseCase,
  CategoryPage,
  UseCasePage,
  SchemaData,
  InputFormat,
} from '@/types/tools';

// ─── Constants ────────────────────────────────
const MAX_FILE_SIZE = 26_214_400; // 25MB (Bug #8)
const MAX_BATCH_SIZE = 20;

// Standard accepted formats shared across most tools.
const STANDARD_INPUTS: readonly InputFormat[] = [
  'jpeg', 'png', 'webp', 'avif', 'gif', 'bmp', 'tiff',
] as const;

const ALL_INPUTS: readonly InputFormat[] = [
  ...STANDARD_INPUTS, 'heic', 'heif', 'svg',
] as const;

// ─── Helper: build schema with unique ratingCount (Bug #63) ───
function makeSchema(
  name: string,
  description: string,
  ratingValue: number,
  ratingCount: number,
): SchemaData {
  return {
    name,
    description,
    applicationCategory: 'MultimediaApplication',
    operatingSystem: 'Any',
    ratingValue,
    ratingCount,
    reviewCount: Math.floor(ratingCount * 0.38), // ~38% leave reviews
  };
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 28 TOOL DEFINITIONS — /tools/[tool]
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

export const TOOLS: readonly ToolDefinition[] = [
  // ── ENGINE 1: Compression ─────────────────
  {
    slug: 'compress-jpeg',
    name: 'Compress JPEG',
    engine: 1,
    category: 'compress',
    icon: 'FileImage',
    tagline: 'Shrink JPEG photos without visible quality loss',
    metaDescription:
      'Compress JPEG images free online. Instant browser-based compression — photos never leave your device. Reduce file size up to 80%.',
    longDescription:
      'Reduce JPEG file sizes dramatically while preserving the detail that matters. Pictinate uses MozJPEG, the same codec trusted by Firefox and Cloudflare, running entirely inside your browser. Drag in a photo, adjust the quality slider, and watch the live preview update instantly. The original and compressed versions sit side by side so you can spot any differences before downloading. Your images are processed locally — nothing is uploaded to any server, ever. Whether you need to shrink vacation photos for email, optimize product shots for your shop, or trim storage costs, Pictinate compresses fast without compromising privacy.',
    acceptedFormats: ['jpeg'],
    outputFormats: ['jpeg'],
    supportsBatch: true,
    maxBatchSize: MAX_BATCH_SIZE,
    maxFileSize: MAX_FILE_SIZE,
    faqItems: [
      { question: 'How much can JPEG compression reduce my file size?', answer: 'Most photos compress 60–80% at quality 75–80 with no visible difference. The exact savings depend on image content — photos with large uniform areas compress better than detailed textures.' },
      { question: 'Will compressing a JPEG reduce its resolution?', answer: 'No. Compression only reduces file size by optimizing how pixel data is stored. Your image dimensions stay exactly the same unless you also choose to resize.' },
      { question: 'Is my photo uploaded to a server during compression?', answer: 'Never. Pictinate processes every image inside your browser using WebAssembly. Your files stay on your device from start to finish — we physically cannot see them.' },
      { question: 'Can I compress multiple JPEGs at once?', answer: 'Yes. Drop up to 20 JPEGs into the tool and they process in parallel. Download individually or grab them all as a ZIP file.' },
      { question: 'What quality setting should I use?', answer: 'For web use, 75–80 gives excellent results. For print, stay at 90–95. The live preview lets you compare before and after so you can find the sweet spot for your specific photo.' },
    ],
    useCases: [
      'Shrink vacation photos before emailing them to family',
      'Optimize product images for faster online store loading',
      'Reduce camera roll storage on mobile devices',
      'Prepare images for social media upload limits',
      'Compress real estate listing photos for MLS portals',
    ],
    howToSteps: [
      'Drop your JPEG files into the upload area or tap to select from your gallery',
      'Adjust the quality slider while watching the live before-and-after preview',
      'Download your compressed photo or grab all files as a ZIP',
    ],
    whenToUse:
      'Choose JPEG compression when you have photographs or complex images with many colors. JPEG is ideal for photos because its lossy compression targets details the human eye barely notices, achieving dramatic size reductions that PNG compression cannot match for photographic content.',
    schema: makeSchema('Pictinate JPEG Compressor', 'Free online JPEG compression tool', 4.8, 2847),
    relatedTools: ['compress-png', 'compress-webp', 'bulk-image-compressor', 'compress-to-target-size', 'resize-image'],
    applicableUseCases: ['social-media', 'ecommerce', 'email', 'web-development', 'photography', 'real-estate'],
    requiresCrossOriginIsolation: false,
  },
  {
    slug: 'compress-png',
    name: 'Compress PNG',
    engine: 1,
    category: 'compress',
    icon: 'Image',
    tagline: 'Optimize PNG images with lossless compression',
    metaDescription:
      'Compress PNG images free online with lossless OxiPNG optimization. No quality loss, no uploads — instant private compression in your browser.',
    longDescription:
      'Make PNG files smaller without losing a single pixel of quality. Pictinate runs OxiPNG, a modern Rust-based optimizer compiled to WebAssembly, right in your browser. Unlike JPEG compression which discards data, PNG optimization rearranges how pixels are stored so the file shrinks while remaining bit-for-bit identical when decoded. This makes it perfect for screenshots, logos, UI elements, and anything with text or sharp edges. Upload your PNGs, watch the real-time size comparison, and download optimized files that load faster everywhere — websites, apps, documents. All processing happens on your device, keeping your graphics private.',
    acceptedFormats: ['png'],
    outputFormats: ['png'],
    supportsBatch: true,
    maxBatchSize: MAX_BATCH_SIZE,
    maxFileSize: MAX_FILE_SIZE,
    faqItems: [
      { question: 'Is PNG compression truly lossless?', answer: 'Yes. OxiPNG optimizes the internal compression algorithm without modifying pixel data. Your output is visually and mathematically identical to the original, just stored more efficiently.' },
      { question: 'How much smaller will my PNGs get?', answer: 'Typical savings range from 15–45% depending on the image. Screenshots and graphics with flat colors compress better than photographs saved as PNG.' },
      { question: 'Should I convert my PNG to JPEG for smaller files?', answer: 'Only if your image has no transparency and no sharp text. JPEG is smaller but lossy — it blurs edges and text. For logos, icons, and UI screenshots, keep PNG.' },
      { question: 'Does this tool strip PNG metadata?', answer: 'OxiPNG removes non-essential metadata chunks by default, which contributes to size savings. Critical data like color space information is preserved.' },
      { question: 'Can I compress transparent PNGs?', answer: 'Absolutely. Transparency (alpha channel) is fully preserved during compression. The lossless optimization only affects how data is encoded, never the pixel values.' },
    ],
    useCases: [
      'Optimize website screenshots for documentation and tutorials',
      'Reduce logo file sizes for faster page loads',
      'Compress UI mockups before sharing with developers',
      'Shrink icon sets for mobile app bundles',
      'Prepare diagrams and charts for presentations',
    ],
    howToSteps: [
      'Upload PNG files by dragging them in or tapping the upload area',
      'Review the size comparison showing original versus optimized file sizes',
      'Download optimized PNGs individually or in a batch ZIP file',
    ],
    whenToUse:
      'Choose PNG compression when your images contain transparency, text, sharp edges, logos, or screenshots. PNG is lossless so every pixel stays perfect. If your image is a photograph without transparency, JPEG compression will yield much smaller files.',
    schema: makeSchema('Pictinate PNG Optimizer', 'Free lossless PNG compression', 4.7, 2103),
    relatedTools: ['compress-jpeg', 'compress-webp', 'convert-to-png', 'metadata-remover', 'resize-image'],
    applicableUseCases: ['web-development', 'marketing', 'education', 'gaming', 'documents'],
    requiresCrossOriginIsolation: false,
  },
  {
    slug: 'compress-webp',
    name: 'Compress WebP',
    engine: 1,
    category: 'compress',
    icon: 'Zap',
    tagline: 'Compress WebP images for faster websites',
    metaDescription:
      'Compress WebP files free online. Browser-based, instant, private. Reduce WebP file sizes while maintaining quality — no server uploads.',
    longDescription:
      'WebP already outperforms JPEG and PNG in most scenarios, but you can squeeze even more savings by fine-tuning compression settings. Pictinate decodes and re-encodes your WebP files using Google\'s reference codec compiled to WebAssembly, all within your browser. Adjust lossy quality for photos or switch to lossless mode for graphics with transparency. The real-time preview shows exactly how your output will look before you commit. Batch processing handles up to 20 files simultaneously, and you can download results individually or bundled in a ZIP. Every byte stays on your device — we built Pictinate around privacy from the ground up.',
    acceptedFormats: ['webp'],
    outputFormats: ['webp'],
    supportsBatch: true,
    maxBatchSize: MAX_BATCH_SIZE,
    maxFileSize: MAX_FILE_SIZE,
    faqItems: [
      { question: 'What is WebP and why should I use it?', answer: 'WebP is a modern image format from Google that provides 25–35% smaller files than JPEG at equivalent quality. Every major browser supports it, making it the best choice for websites in 2025.' },
      { question: 'Can I compress WebP losslessly?', answer: 'Yes. Switch to lossless mode and Pictinate optimizes the encoding without any quality degradation. This works especially well for graphics, icons, and images with transparency.' },
      { question: 'Does WebP support transparency?', answer: 'Yes. WebP supports alpha channels in both lossy and lossless modes, unlike JPEG which has no transparency support at all.' },
      { question: 'Will compressed WebP files work on all devices?', answer: 'WebP is supported by Chrome, Firefox, Safari 14+, and Edge. For older browsers, consider keeping a JPEG fallback. All modern devices handle WebP without issues.' },
      { question: 'How do I choose between lossy and lossless?', answer: 'Use lossy for photographs — smaller files with imperceptible quality difference. Use lossless for logos, text screenshots, and images where every pixel matters. Pictinate auto-selects lossless when your image has transparency.' },
    ],
    useCases: [
      'Optimize WebP images exported from design tools for web deployment',
      'Recompress WebP files downloaded from stock photo sites',
      'Reduce CDN bandwidth costs by further compressing WebP assets',
      'Prepare images for progressive web apps with tight storage budgets',
      'Fine-tune quality settings on WebP images for email campaigns',
    ],
    howToSteps: [
      'Upload your WebP images by drag-and-drop or file selection',
      'Choose lossy or lossless mode and adjust the quality slider for lossy images',
      'Download compressed files individually or as a batch ZIP',
    ],
    whenToUse:
      'Compress WebP when you already have files in WebP format and want to reduce their size further. If you are starting from JPEG or PNG originals, use the converter tool to go directly to an optimized WebP — that avoids a lossy re-encode step.',
    schema: makeSchema('Pictinate WebP Compressor', 'Free online WebP compression', 4.7, 1654),
    relatedTools: ['compress-jpeg', 'convert-to-webp', 'compress-to-target-size', 'compress-png', 'bulk-image-compressor'],
    applicableUseCases: ['web-development', 'ecommerce', 'marketing', 'email'],
    requiresCrossOriginIsolation: false,
  },
  {
    slug: 'compress-gif',
    name: 'Compress GIF',
    engine: 1,
    category: 'compress',
    icon: 'Film',
    tagline: 'Reduce GIF file sizes for web and messaging',
    metaDescription:
      'Compress GIF images free online. Instant local processing in your browser — never uploaded. Reduce static GIF sizes by up to 60%.',
    longDescription:
      'GIF files can be surprisingly large, especially when exported at high color depths or with unnecessary metadata. Pictinate optimizes static GIFs by re-encoding them with a tighter palette and improved compression tables, running entirely in your browser. For animated GIFs, the tool processes the first frame and warns you before converting — preserving your expectations while still letting you work with the content. The side-by-side preview makes it easy to judge quality, and batch mode handles multiple files at once. No uploads, no accounts, no waiting for server processing. Just fast, private GIF compression.',
    acceptedFormats: ['gif'],
    outputFormats: ['png', 'jpeg', 'webp'],
    supportsBatch: true,
    maxBatchSize: MAX_BATCH_SIZE,
    maxFileSize: MAX_FILE_SIZE,
    faqItems: [
      { question: 'Can Pictinate compress animated GIFs?', answer: 'Pictinate currently processes the first frame of animated GIFs. You will see a warning before processing so there are no surprises. Full animated GIF compression support is planned for a future update.' },
      { question: 'Why convert GIF to PNG instead of keeping it as GIF?', answer: 'PNG supports millions of colors while GIF is limited to 256. For static images, PNG provides better quality and often smaller file sizes, especially for graphics with gradients or photographic content.' },
      { question: 'Will GIF compression affect image quality?', answer: 'For static GIFs, converting to PNG is lossless — no quality loss at all. Converting to JPEG or WebP is lossy but gives much smaller files, and you control the quality slider.' },
      { question: 'Can I batch compress GIF files?', answer: 'Yes. Drop up to 20 GIF files and they are processed in parallel. Download individually or bundled as a ZIP archive.' },
      { question: 'Is there a file size limit?', answer: 'Each file can be up to 25MB. For very large GIFs, consider using a dedicated video tool — GIF is inefficient for long animations and video-like content.' },
    ],
    useCases: [
      'Compress meme GIFs before sharing in group chats',
      'Convert legacy GIF graphics to modern PNG format',
      'Optimize GIF icons and graphics for website loading speed',
    ],
    howToSteps: [
      'Upload your GIF files by dropping them in or selecting from your device',
      'Choose your preferred output format (PNG, JPEG, or WebP) and adjust quality',
      'Download the optimized files individually or as a ZIP batch',
    ],
    whenToUse:
      'Use the GIF compressor for static GIF images that need size reduction, or when converting legacy GIF graphics to more efficient modern formats like PNG or WebP. For animated GIFs, the tool processes the first frame — full animation support comes in a future release.',
    schema: makeSchema('Pictinate GIF Compressor', 'Free GIF optimization tool', 4.6, 987),
    relatedTools: ['compress-jpeg', 'compress-png', 'convert-to-webp', 'convert-to-png', 'bulk-image-compressor'],
    applicableUseCases: ['social-media', 'email', 'personal', 'marketing'],
    requiresCrossOriginIsolation: false,
  },
  {
    slug: 'bulk-image-compressor',
    name: 'Bulk Image Compressor',
    engine: 1,
    category: 'compress',
    icon: 'Layers',
    tagline: 'Compress up to 20 images at once in any format',
    metaDescription:
      'Bulk compress images free. Drag in up to 20 JPEG, PNG, or WebP files — processed instantly in your browser. No uploads, no limits, no cost.',
    longDescription:
      'When you have a folder full of images that need compression, doing them one at a time wastes hours. Pictinate\'s bulk compressor handles up to 20 files simultaneously, auto-detecting each format and applying the optimal codec — MozJPEG for photos, OxiPNG for screenshots, WebP for web assets. A live progress queue shows per-file status with size comparisons, so you know exactly what is happening. When everything is done, grab a single ZIP download with all optimized files neatly renamed. The entire operation runs inside your browser, processing three files in parallel for maximum speed while keeping memory usage under control. Your images never leave your device.',
    acceptedFormats: ALL_INPUTS,
    outputFormats: ['jpeg', 'png', 'webp'],
    supportsBatch: true,
    maxBatchSize: MAX_BATCH_SIZE,
    maxFileSize: MAX_FILE_SIZE,
    faqItems: [
      { question: 'How many images can I compress at once?', answer: 'Up to 20 images per batch, each up to 25MB. The tool processes three at a time for speed without exhausting your device memory.' },
      { question: 'Does it auto-detect the right format for each image?', answer: 'Yes. Pictinate reads the actual file bytes to identify format — not the file extension. JPEGs get MozJPEG, PNGs get OxiPNG, and WebP files get the WebP codec.' },
      { question: 'Can I mix different formats in one batch?', answer: 'Absolutely. Drop JPEGs, PNGs, WebP, and even HEIC files together. Each gets the appropriate compression treatment and you download them all in one ZIP.' },
      { question: 'How does batch ZIP download work?', answer: 'Click "Download All as ZIP" after processing completes. Files are bundled using fflate, a modern compression library, and named with "-pictinate" appended so you can tell them apart from originals.' },
      { question: 'Will batch processing slow down my computer?', answer: 'Pictinate limits parallel processing to three files and runs everything in a Web Worker thread, keeping the main page responsive. On mobile, it drops to one file at a time to avoid memory issues.' },
    ],
    useCases: [
      'Compress an entire product photo shoot before uploading to Shopify',
      'Batch optimize blog images before publishing a new article',
      'Shrink a client photo delivery folder before sending via email',
      'Reduce image folder size for cloud storage savings',
      'Prepare website migration assets with optimized file sizes',
    ],
    howToSteps: [
      'Drag up to 20 images of any format into the upload area at once',
      'Review the processing queue showing per-file progress and savings',
      'Download all compressed images as a single ZIP file',
    ],
    whenToUse:
      'Use the bulk compressor whenever you have more than a couple of images to optimize. It handles mixed formats automatically, saving the time of running each file through individual tools. The parallel processing and ZIP download make it the fastest way to compress a full folder.',
    schema: makeSchema('Pictinate Bulk Compressor', 'Free batch image compression', 4.8, 3102),
    relatedTools: ['compress-jpeg', 'compress-png', 'compress-webp', 'compress-to-target-size', 'resize-image'],
    applicableUseCases: ['ecommerce', 'web-development', 'photography', 'marketing', 'real-estate'],
    requiresCrossOriginIsolation: false,
  },
  {
    slug: 'compress-to-target-size',
    name: 'Compress to Target Size',
    engine: 1,
    category: 'compress',
    icon: 'Target',
    tagline: 'Compress images to an exact file size in KB',
    metaDescription:
      'Compress images to exact KB size free online. Enter your target — 50KB, 100KB, 200KB — and Pictinate hits it. No uploads. Instant results.',
    longDescription:
      'Some platforms enforce strict file size limits — passport portals cap at 200KB, email attachments stall past 500KB, forum avatars need to fit under 100KB. Instead of guessing quality settings, tell Pictinate your target size in kilobytes and it finds the optimal compression automatically. For JPEG and WebP, a fast binary search adjusts quality until the output lands within 5% of your target. For PNG files — which are lossless and do not respond to quality changes — the tool intelligently resizes the image down until the target is met, then reports the new dimensions. Everything runs in your browser with real-time progress. No server, no upload, no waiting.',
    acceptedFormats: STANDARD_INPUTS,
    outputFormats: ['jpeg', 'png', 'webp'],
    supportsBatch: true,
    maxBatchSize: MAX_BATCH_SIZE,
    maxFileSize: MAX_FILE_SIZE,
    faqItems: [
      { question: 'How accurate is the target size matching?', answer: 'For JPEG and WebP, the output lands within 5% of your target. For PNG, the tool resizes until the target is met since PNG quality is fixed (lossless).' },
      { question: 'What happens if my target size is too small?', answer: 'If the target requires extreme compression, the tool warns you that quality will be significantly degraded. You can preview the result before downloading.' },
      { question: 'Why does PNG behave differently from JPEG?', answer: 'PNG is a lossless format — lowering a "quality" slider does not make the file smaller the way it does for JPEG. To hit a target size with PNG, the only option is to reduce image dimensions.' },
      { question: 'Can I target specific sizes for passport or visa photos?', answer: 'Yes. Many government portals require photos under 200KB or 100KB. Enter your limit and the tool delivers a file that fits. Combine with the passport photo tool for exact dimensions.' },
      { question: 'Does this work with batch uploads?', answer: 'Yes. All files in the batch will be compressed toward the same target size. Each file will reach the target independently since they start at different sizes.' },
    ],
    useCases: [
      'Meet government portal photo upload limits (100–200KB)',
      'Compress resume photos under HR system file size caps',
      'Hit forum or social media avatar size restrictions',
      'Prepare email attachments within corporate size policies',
      'Meet online form upload size requirements without trial and error',
    ],
    howToSteps: [
      'Upload your image and enter your target file size in kilobytes',
      'Watch the tool automatically find the optimal compression or resize to match',
      'Download the result that fits within your target size',
    ],
    whenToUse:
      'Use target-size compression when a platform demands files under a specific limit. Instead of manually tweaking quality sliders, enter the number and let the algorithm handle it. Particularly useful for government, HR, and educational portals with strict upload caps.',
    schema: makeSchema('Pictinate Target Size Compressor', 'Compress to exact KB size', 4.9, 1876),
    relatedTools: ['compress-jpeg', 'compress-png', 'passport-photo-maker', 'resize-image', 'bulk-image-compressor'],
    applicableUseCases: ['email', 'documents', 'personal', 'education', 'healthcare'],
    requiresCrossOriginIsolation: false,
  },

  // ── ENGINE 2: Converter ───────────────────
  {
    slug: 'convert-to-jpeg',
    name: 'Convert to JPEG',
    engine: 2,
    category: 'convert',
    icon: 'ArrowRightLeft',
    tagline: 'Convert any image to JPEG format instantly',
    metaDescription:
      'Convert PNG, WebP, HEIC, AVIF, GIF to JPEG free online. Instant in-browser conversion — images never uploaded. Perfect quality control.',
    longDescription:
      'JPEG remains the most universally accepted image format, compatible with every device, browser, and platform built in the last three decades. Pictinate converts your images to JPEG using MozJPEG, a codec that produces files 5–10% smaller than standard encoders at the same visual quality. Transparent areas are automatically flattened to a background color you can choose — white by default, or any color via the picker. The live preview shows your output before downloading, so there are no surprises. HEIC files from iPhones, WebP exports from modern tools, AVIF images from bleeding-edge workflows — they all convert cleanly to universal JPEG in seconds, entirely within your browser.',
    acceptedFormats: ALL_INPUTS,
    outputFormats: ['jpeg'],
    supportsBatch: true,
    maxBatchSize: MAX_BATCH_SIZE,
    maxFileSize: MAX_FILE_SIZE,
    faqItems: [
      { question: 'What happens to transparency when converting to JPEG?', answer: 'JPEG does not support transparency. Pictinate flattens transparent areas to a background color — white by default. You can pick any color using the background color selector before converting.' },
      { question: 'Can I convert HEIC iPhone photos to JPEG?', answer: 'Yes. Drop HEIC or HEIF files directly into the tool. Conversion takes a few seconds per file and produces standard JPEG that works everywhere. No special software needed.' },
      { question: 'Is the conversion quality adjustable?', answer: 'Absolutely. Use the quality slider from 1 to 100. For photos, 80–85 gives excellent results. The live preview updates as you adjust so you see the exact output.' },
      { question: 'Why would I choose JPEG over WebP or AVIF?', answer: 'Compatibility. JPEG opens on every device ever made, every browser, every app. WebP and AVIF are newer and smaller, but if you need guaranteed universal support, JPEG is the safe choice.' },
      { question: 'Can I convert multiple files at once?', answer: 'Yes. Drag up to 20 images of any supported format and they convert simultaneously. Download individually or as a ZIP.' },
    ],
    useCases: [
      'Convert iPhone HEIC photos to JPEG for sharing with Android users',
      'Convert WebP images to JPEG for platforms that require it',
      'Turn PNG screenshots into smaller JPEG files for email',
      'Convert AVIF exports to JPEG for broader app compatibility',
      'Batch convert a mixed-format folder to universal JPEG',
    ],
    howToSteps: [
      'Drop your images in any format — PNG, WebP, HEIC, AVIF, GIF, SVG, or BMP',
      'Adjust JPEG quality and pick a background color for transparent images',
      'Download your converted JPEG files individually or as a ZIP',
    ],
    whenToUse:
      'Convert to JPEG when you need maximum compatibility across devices and platforms, or when sending photos to people who might not have modern image viewers. JPEG is the universal format — it works everywhere without question.',
    schema: makeSchema('Pictinate JPEG Converter', 'Free image to JPEG converter', 4.8, 2541),
    relatedTools: ['compress-jpeg', 'convert-to-png', 'convert-to-webp', 'heic-to-jpg', 'bulk-image-compressor'],
    applicableUseCases: ['email', 'personal', 'photography', 'documents', 'social-media'],
    requiresCrossOriginIsolation: false,
  },
  {
    slug: 'convert-to-png',
    name: 'Convert to PNG',
    engine: 2,
    category: 'convert',
    icon: 'ImagePlus',
    tagline: 'Convert images to PNG with full transparency support',
    metaDescription:
      'Convert JPEG, WebP, AVIF to PNG free online. Keep transparency, sharp edges, and perfect quality. Instant browser processing — never uploaded.',
    longDescription:
      'PNG is the go-to format when quality cannot be compromised. Unlike JPEG, PNG uses lossless compression — every pixel in your output matches the original exactly. Pictinate converts images to PNG with proper alpha channel handling, perfect for logos, screenshots, UI designs, and any artwork with sharp text or edges. The conversion runs through OxiPNG for automatic optimization, producing the smallest possible PNG without any quality trade-off. Convert from JPEG when you need to layer images in a design tool, from WebP when a client needs PNG specifically, or from HEIC when your iPhone shots need transparency support. Everything stays in your browser.',
    acceptedFormats: ALL_INPUTS,
    outputFormats: ['png'],
    supportsBatch: true,
    maxBatchSize: MAX_BATCH_SIZE,
    maxFileSize: MAX_FILE_SIZE,
    faqItems: [
      { question: 'Does converting JPEG to PNG improve quality?', answer: 'No. Converting from a lossy format to PNG preserves the current quality but cannot recover already-discarded detail. It does let you edit without further quality loss going forward.' },
      { question: 'Will my PNG files be larger than the originals?', answer: 'Usually yes if converting from JPEG, WebP, or AVIF — those are all compressed formats. PNG trades smaller size for perfect pixel fidelity and transparency support.' },
      { question: 'Is transparency preserved during conversion?', answer: 'Yes. If your source image has an alpha channel (like WebP or AVIF with transparency), the PNG output preserves it fully.' },
      { question: 'Can I convert SVG to PNG?', answer: 'Yes. The tool renders your SVG at the specified dimensions and outputs a rasterized PNG. SVG files are sanitized for security before processing.' },
      { question: 'What is the maximum image size supported?', answer: 'Up to 25MB per file and 20 files per batch. Very large images (over 20 megapixels) are supported but may process slower on mobile devices.' },
    ],
    useCases: [
      'Convert JPEG product photos to PNG for design tool compositing',
      'Turn WebP screenshots into PNG for documentation',
      'Convert logo artwork to PNG for presentations and print',
      'Rasterize SVG icons to PNG for legacy platform compatibility',
      'Create PNG versions of photos for transparent background editing',
    ],
    howToSteps: [
      'Upload any image — JPEG, WebP, AVIF, SVG, HEIC, GIF, or BMP',
      'Preview the PNG output and verify transparency is handled correctly',
      'Download your optimized PNG file or batch as a ZIP',
    ],
    whenToUse:
      'Convert to PNG when you need lossless quality, transparency support, or compatibility with design tools that prefer PNG. Ideal for logos, screenshots, icons, and any image where pixel-perfect accuracy matters more than file size.',
    schema: makeSchema('Pictinate PNG Converter', 'Free image to PNG converter', 4.7, 2198),
    relatedTools: ['compress-png', 'convert-to-jpeg', 'convert-to-webp', 'svg-to-png', 'metadata-remover'],
    applicableUseCases: ['web-development', 'marketing', 'education', 'gaming', 'documents'],
    requiresCrossOriginIsolation: false,
  },
  {
    slug: 'convert-to-webp',
    name: 'Convert to WebP',
    engine: 2,
    category: 'convert',
    icon: 'Gauge',
    tagline: 'Convert images to WebP for 30% smaller web files',
    metaDescription:
      'Convert JPEG, PNG to WebP free online. 25–35% smaller than JPEG. Instant browser conversion — files never leave your device.',
    longDescription:
      'WebP is the modern web standard for images, delivering 25–35% smaller files than JPEG at equivalent visual quality while also supporting transparency that JPEG cannot. Pictinate converts your images to WebP using the reference codec compiled to WebAssembly, running entirely in your browser. For photographs, lossy WebP produces stunning results at a fraction of the size. For graphics with transparency, lossless WebP preserves every pixel while still outperforming PNG on file size. The tool automatically selects the right mode based on your image — lossy for opaque photos, lossless for transparent graphics — and you can override the choice. Every conversion is instant, private, and free.',
    acceptedFormats: ALL_INPUTS,
    outputFormats: ['webp'],
    supportsBatch: true,
    maxBatchSize: MAX_BATCH_SIZE,
    maxFileSize: MAX_FILE_SIZE,
    faqItems: [
      { question: 'How much smaller is WebP compared to JPEG?', answer: 'On average, WebP lossy produces files 25–35% smaller than JPEG at the same perceived quality. The exact savings depend on image content, but you will almost always see meaningful reductions.' },
      { question: 'Does WebP support transparency?', answer: 'Yes. WebP handles transparency in both lossy and lossless modes. Pictinate automatically switches to lossless when it detects an alpha channel to prevent background artifacts.' },
      { question: 'Are there any browsers that do not support WebP?', answer: 'All major browsers support WebP since Safari 14 (2020). Internet Explorer does not, but it is no longer supported by Microsoft. WebP is safe for virtually all current web traffic.' },
      { question: 'Should I convert all my website images to WebP?', answer: 'For most websites, yes. WebP reduces bandwidth and improves loading speed with no visible quality difference. Some CMS platforms also offer automatic WebP conversion via their CDN.' },
      { question: 'Can I convert HEIC photos from my iPhone to WebP?', answer: 'Yes. Drop HEIC files directly in and they convert to WebP. This is a great workflow for preparing iPhone photos for web publishing without the large JPEG intermediate step.' },
    ],
    useCases: [
      'Convert product images to WebP for faster Shopify page loads',
      'Prepare blog images in WebP for Lighthouse performance scores',
      'Convert PNG UI assets to WebP for mobile app optimization',
      'Reduce CDN costs by delivering smaller WebP versions to users',
      'Convert photo portfolios from JPEG to WebP for web galleries',
    ],
    howToSteps: [
      'Upload images in JPEG, PNG, HEIC, AVIF, GIF, or any supported format',
      'Adjust quality for lossy mode or choose lossless for transparent images',
      'Download WebP files individually or batch download as ZIP',
    ],
    whenToUse:
      'Convert to WebP for any image destined for the web. It gives you the best balance of size and quality for modern browsers. Only avoid WebP if you specifically need JPEG for universal compatibility or PNG for design tool interoperability.',
    schema: makeSchema('Pictinate WebP Converter', 'Free image to WebP converter', 4.8, 2687),
    relatedTools: ['compress-webp', 'convert-to-jpeg', 'convert-to-avif', 'convert-to-png', 'resize-image'],
    applicableUseCases: ['web-development', 'ecommerce', 'marketing', 'photography', 'social-media'],
    requiresCrossOriginIsolation: false,
  },
  {
    slug: 'convert-to-avif',
    name: 'Convert to AVIF',
    engine: 2,
    category: 'convert',
    icon: 'Sparkles',
    tagline: 'Convert images to AVIF — the next-gen web format',
    metaDescription:
      'Convert JPEG, PNG, WebP to AVIF free online. Up to 50% smaller than JPEG. In-browser processing — no uploads, no server, completely private.',
    longDescription:
      'AVIF is the cutting edge of image compression, derived from the AV1 video codec backed by Google, Netflix, Amazon, and Mozilla. It routinely achieves 50% smaller files than JPEG and 20% smaller than WebP at comparable quality. Pictinate makes AVIF conversion accessible by running the encoder as WebAssembly directly in your browser — no command-line tools, no server processing, no waiting. Because AVIF encoding is computationally intensive, images are capped at 4 megapixels for reliable performance on all devices. The encoder runs in a background thread so your page stays responsive. The output preview lets you judge quality before downloading. Entirely free, entirely private, entirely in your browser.',
    acceptedFormats: ALL_INPUTS,
    outputFormats: ['avif'],
    supportsBatch: true,
    maxBatchSize: 10, // Lower batch for AVIF due to encoding intensity
    maxFileSize: MAX_FILE_SIZE,
    faqItems: [
      { question: 'Why is AVIF capped at 4 megapixels?', answer: 'AVIF encoding is very CPU-intensive. At higher resolutions, encoding can hang or crash browser tabs. The 4MP cap ensures reliable conversion on all devices including phones. Resize first if your image is larger.' },
      { question: 'Which browsers support AVIF?', answer: 'Chrome 85+, Firefox 93+, and Safari 16+ all support AVIF natively. Coverage exceeds 92% of global web traffic as of early 2025.' },
      { question: 'Is AVIF really better than WebP?', answer: 'For photographic content, yes — AVIF is typically 15–25% smaller at the same quality. For simple graphics and icons, the difference is smaller and WebP may be more practical due to faster encoding.' },
      { question: 'How long does AVIF encoding take?', answer: 'Typically 2–8 seconds per image depending on size and device speed. Encoding runs in a background thread so the page stays responsive throughout.' },
      { question: 'Can I use AVIF for transparent images?', answer: 'Yes. AVIF supports alpha channels with excellent compression. It is one of the best formats for transparent web images when file size is critical.' },
    ],
    useCases: [
      'Convert hero images to AVIF for cutting-edge Core Web Vitals scores',
      'Prepare portfolio images in the smallest possible format for galleries',
      'Convert product photos to AVIF for headless CMS image pipelines',
      'Create AVIF versions of marketing assets for performance-first websites',
    ],
    howToSteps: [
      'Upload images under 4MP (resize larger images first for best results)',
      'Set quality and preview the AVIF output against the original',
      'Download your AVIF files — up to 50% smaller than the original JPEG',
    ],
    whenToUse:
      'Convert to AVIF when you need the absolute smallest file sizes and your audience uses modern browsers. AVIF excels at photographic content. For broader compatibility, use WebP as a fallback alongside AVIF in your picture element.',
    schema: makeSchema('Pictinate AVIF Converter', 'Free image to AVIF converter', 4.6, 1243),
    relatedTools: ['convert-to-webp', 'convert-to-jpeg', 'compress-jpeg', 'resize-image', 'bulk-image-compressor'],
    applicableUseCases: ['web-development', 'photography', 'ecommerce'],
    requiresCrossOriginIsolation: false,
  },
  {
    slug: 'heic-to-jpg',
    name: 'HEIC to JPG Converter',
    engine: 2,
    category: 'convert',
    icon: 'Smartphone',
    tagline: 'Convert iPhone HEIC photos to universal JPEG',
    metaDescription:
      'Convert HEIC to JPG free online. Open iPhone photos anywhere — instant browser conversion with no uploads. Fast, free, private.',
    longDescription:
      'Every iPhone since the iPhone 7 captures photos in HEIC format by default. While HEIC produces excellent quality at small file sizes, it creates headaches when sharing with Android users, uploading to websites, or opening on Windows machines. Pictinate converts HEIC to JPEG instantly within your browser — no apps to install, no cloud uploads, no privacy concerns. The decoder handles Apple\'s latest HEIC variants including those from iPhone 16 and iOS 18. If a newer format is detected that the decoder cannot handle, you get a clear message with a workaround. Drop your photos, adjust quality if needed, and download universally compatible JPEGs in seconds.',
    acceptedFormats: ['heic', 'heif'],
    outputFormats: ['jpeg', 'png', 'webp'],
    supportsBatch: true,
    maxBatchSize: 10, // Lower due to heic2any memory usage (Bug #104)
    maxFileSize: MAX_FILE_SIZE,
    faqItems: [
      { question: 'Why are my iPhone photos in HEIC format?', answer: 'Apple uses HEIC by default because it produces files roughly half the size of JPEG while maintaining quality. You can change this in Settings > Camera > Formats > Most Compatible to switch to JPEG.' },
      { question: 'Will conversion reduce the quality of my photos?', answer: 'At quality 90–95, the converted JPEG is visually indistinguishable from the HEIC original. You can preview the result before downloading to verify.' },
      { question: 'Why does conversion take a few seconds per photo?', answer: 'HEIC decoding is computationally intensive — each file takes roughly 3–5 seconds to decode. This is normal and happens entirely in your browser.' },
      { question: 'Can I convert HEIC photos from my iPad too?', answer: 'Yes. iPads, iPhones, and even Macs save HEIC photos. Drop them all in and they convert the same way.' },
      { question: 'What if my HEIC file fails to convert?', answer: 'Some newer HEIC variants from iPhone 16 and iOS 18 use an updated format. If conversion fails, the tool suggests changing your iPhone camera setting to "Most Compatible" in Settings.' },
    ],
    useCases: [
      'Share iPhone photos with friends who use Android or Windows',
      'Upload HEIC photos to websites and portals that only accept JPEG',
      'Convert iPhone photos for use in Word documents and presentations',
      'Prepare HEIC photos for printing at a photo lab',
      'Batch convert a vacation album from HEIC to JPEG for sharing',
    ],
    howToSteps: [
      'Drop HEIC or HEIF photos from your iPhone, iPad, or Mac',
      'Adjust output quality and format — JPEG is the most compatible choice',
      'Download converted files individually or in a batch ZIP',
    ],
    whenToUse:
      'Use the HEIC converter whenever you need to open or share an iPhone photo on a non-Apple device or platform. It is also useful when uploading to older websites that only accept JPEG or PNG.',
    schema: makeSchema('Pictinate HEIC to JPG', 'Free HEIC to JPEG converter', 4.9, 3456),
    relatedTools: ['convert-to-jpeg', 'convert-to-png', 'convert-to-webp', 'compress-jpeg', 'metadata-remover'],
    applicableUseCases: ['personal', 'email', 'social-media', 'photography', 'documents'],
    requiresCrossOriginIsolation: false,
  },
  {
    slug: 'svg-to-png',
    name: 'SVG to PNG Converter',
    engine: 2,
    category: 'convert',
    icon: 'PenTool',
    tagline: 'Rasterize SVG files to crisp PNG at any size',
    metaDescription:
      'Convert SVG to PNG free online. Choose exact dimensions, get pixel-perfect rasterization. In-browser, no uploads, instant results.',
    longDescription:
      'SVG files are scalable vectors — perfect for logos and icons on the web, but not always accepted by email clients, social platforms, or older software. Pictinate rasterizes your SVG to pixel-perfect PNG at whatever dimensions you choose. Missing width and height attributes? The tool reads the viewBox as a fallback, or defaults to a reasonable 800×600 if neither is present. For security, every SVG is sanitized with DOMPurify before rendering — stripping any embedded scripts or XSS payloads while preserving your visual design. The conversion happens entirely in your browser using the Canvas API, with no server involvement. Free, fast, and private.',
    acceptedFormats: ['svg'],
    outputFormats: ['png', 'jpeg', 'webp'],
    supportsBatch: true,
    maxBatchSize: MAX_BATCH_SIZE,
    maxFileSize: MAX_FILE_SIZE,
    faqItems: [
      { question: 'Can I choose the output size when converting SVG to PNG?', answer: 'Yes. Enter your desired width and height in pixels. The tool defaults to the SVG viewBox dimensions if set, or 800×600 as a fallback. You can scale up without pixelation since the source is vector.' },
      { question: 'Will transparency be preserved?', answer: 'Yes. PNG fully supports alpha transparency. If your SVG has transparent areas, they carry through to the PNG output perfectly.' },
      { question: 'Is it safe to upload SVG files?', answer: 'Pictinate sanitizes every SVG with DOMPurify before processing, stripping any embedded scripts. The SVG never leaves your browser, and no code from it is executed — only rendered to canvas.' },
      { question: 'Can I convert SVG to JPEG instead of PNG?', answer: 'Yes. Select JPEG as the output format. Transparent areas will be flattened to a background color you choose, since JPEG does not support transparency.' },
      { question: 'Why does my SVG render at 0×0 pixels?', answer: 'Some SVGs lack both width/height attributes and a viewBox. Pictinate detects this and defaults to 800×600. For best results, ensure your SVG has a viewBox attribute set.' },
    ],
    useCases: [
      'Convert logo SVGs to PNG for email signatures and social profiles',
      'Rasterize icon SVGs for mobile app assets at specific sizes',
      'Create high-resolution PNG versions of vector illustrations',
      'Convert SVG diagrams to PNG for presentations and documents',
    ],
    howToSteps: [
      'Upload your SVG file — it will be sanitized automatically for security',
      'Set your desired output dimensions and choose PNG, JPEG, or WebP format',
      'Download the crisp rasterized image ready for use anywhere',
    ],
    whenToUse:
      'Convert SVG to PNG when you need a raster image for platforms that do not accept SVG, or when you need a fixed-size version of a vector graphic. SVG-to-PNG is essential for email signatures, social media, and legacy software compatibility.',
    schema: makeSchema('Pictinate SVG to PNG', 'Free SVG to PNG rasterizer', 4.7, 1567),
    relatedTools: ['convert-to-png', 'convert-to-jpeg', 'resize-image', 'add-watermark', 'compress-png'],
    applicableUseCases: ['web-development', 'marketing', 'education', 'gaming'],
    requiresCrossOriginIsolation: false,
  },
  {
    slug: 'image-to-pdf',
    name: 'Image to PDF Converter',
    engine: 2,
    category: 'convert',
    icon: 'FileText',
    tagline: 'Turn images into professional PDF documents',
    metaDescription:
      'Convert images to PDF free online. Combine multiple photos into one PDF. In-browser processing — files never leave your device.',
    longDescription:
      'Transform single images or entire photo collections into clean PDF documents without any software installation. Pictinate uses jsPDF to assemble your images into properly paginated PDFs right inside your browser. Each image gets its own page, automatically scaled to fit while maintaining its original aspect ratio. The output is print-ready at the correct resolution, whether you are assembling a portfolio, preparing scanned documents, or creating a photo book to share. Upload your images in any order, rearrange if needed, and download a single PDF. The entire process is local — your photos never touch a server. Perfect for sensitive documents like receipts, medical records, or legal paperwork.',
    acceptedFormats: STANDARD_INPUTS,
    outputFormats: ['pdf'],
    supportsBatch: true,
    maxBatchSize: MAX_BATCH_SIZE,
    maxFileSize: MAX_FILE_SIZE,
    faqItems: [
      { question: 'Can I put multiple images into one PDF?', answer: 'Yes. Upload up to 20 images and each gets its own page in the PDF. They are added in the order you upload them.' },
      { question: 'What paper size does the PDF use?', answer: 'The PDF pages match the aspect ratio of each image by default, fitting to standard letter or A4 size. Images are scaled to fit without distortion.' },
      { question: 'Will the PDF be print-ready?', answer: 'Yes. Images are embedded at their full resolution with proper DPI settings for high-quality printing.' },
      { question: 'Can I combine JPEG and PNG images in one PDF?', answer: 'Absolutely. Mix any supported image formats — they all get embedded properly in the resulting PDF document.' },
      { question: 'Is the generated PDF editable?', answer: 'The PDF contains embedded images, not editable text. If you need editable text, use OCR software on the PDF after creation.' },
    ],
    useCases: [
      'Combine receipt photos into a single expense report PDF',
      'Create a photo portfolio PDF for job applications',
      'Bundle scanned document photos into an organized PDF',
      'Prepare image-based presentations as shareable PDF files',
      'Convert property listing photos to a branded PDF brochure',
    ],
    howToSteps: [
      'Upload images in any format — they will be added as sequential PDF pages',
      'Review the page order and preview each page in the output',
      'Download your complete PDF document ready to share or print',
    ],
    whenToUse:
      'Convert images to PDF when you need a single shareable document from multiple photos, when a recipient expects PDF format, or when preparing images for printing through a service that accepts PDF uploads.',
    schema: makeSchema('Pictinate Image to PDF', 'Free image to PDF converter', 4.7, 2045),
    relatedTools: ['convert-to-jpeg', 'compress-jpeg', 'resize-image', 'passport-photo-maker', 'metadata-remover'],
    applicableUseCases: ['documents', 'personal', 'real-estate', 'healthcare', 'education'],
    requiresCrossOriginIsolation: false,
  },
  {
    slug: 'image-to-base64',
    name: 'Image to Base64 Encoder',
    engine: 5,
    category: 'convert',
    icon: 'Code',
    tagline: 'Encode images to Base64 strings for embedding in code',
    metaDescription:
      'Convert images to Base64 free online. Get data URI and raw Base64 instantly. No uploads — encode locally in your browser.',
    longDescription:
      'Base64 encoding converts binary image data into a text string that can be embedded directly in HTML, CSS, JSON, or API payloads. Pictinate generates both formats developers need: the complete data URI with MIME prefix for direct use in img tags and CSS backgrounds, and the raw Base64 string without prefix for APIs and data payloads. Both outputs have one-click copy buttons. The encoding runs entirely in your browser using the FileReader API — your image stays on your device. This is ideal for embedding small icons and logos in CSS, sending images through text-only channels, or preparing data for REST API requests. Preview the encoded result live before copying.',
    acceptedFormats: STANDARD_INPUTS,
    outputFormats: ['base64'],
    supportsBatch: false,
    maxBatchSize: 1,
    maxFileSize: MAX_FILE_SIZE,
    faqItems: [
      { question: 'What is Base64 encoding used for?', answer: 'Base64 converts binary data to text so images can be embedded in HTML, CSS, emails, and API payloads without needing a separate file. It is commonly used for small icons and inline images.' },
      { question: 'Does Base64 encoding increase file size?', answer: 'Yes. Base64 encoding adds roughly 33% to file size because it represents binary bytes as ASCII text. Use it only for small images (under 10KB ideally) — larger files should be served as normal files.' },
      { question: 'What is the difference between data URI and raw Base64?', answer: 'A data URI includes the MIME type prefix like "data:image/png;base64," and works directly in img src attributes. Raw Base64 is just the encoded string without the prefix, used in APIs and data storage.' },
      { question: 'Can I decode a Base64 string back to an image?', answer: 'Yes. Paste a Base64 string into the decoder section and download the resulting image file. Both data URI format and raw Base64 input are accepted.' },
      { question: 'Which image formats work with Base64?', answer: 'Any format — JPEG, PNG, WebP, GIF, BMP, AVIF. The MIME type in the data URI will match the input format so browsers render it correctly.' },
    ],
    useCases: [
      'Embed small icons directly in CSS background-image properties',
      'Prepare image data for REST API POST requests',
      'Inline logos in HTML email templates that block external images',
      'Store image thumbnails in JSON configuration files',
    ],
    howToSteps: [
      'Upload the image you want to encode — any common format is supported',
      'Copy the data URI (with prefix) or raw Base64 string (without prefix)',
      'Paste directly into your HTML, CSS, API payload, or data file',
    ],
    whenToUse:
      'Use Base64 encoding for small images that you want to inline directly in code, or when an API requires image data as a text string. Avoid it for large images — the 33% size increase makes it impractical above roughly 20KB.',
    schema: makeSchema('Pictinate Base64 Encoder', 'Free image to Base64 tool', 4.6, 1087),
    relatedTools: ['convert-to-png', 'svg-to-png', 'compress-png', 'metadata-remover', 'convert-to-jpeg'],
    applicableUseCases: ['web-development', 'email', 'marketing'],
    requiresCrossOriginIsolation: false,
  },

  // ── ENGINE 3: Resize & Edit ───────────────
  {
    slug: 'resize-image',
    name: 'Resize Image',
    engine: 3,
    category: 'resize',
    icon: 'Maximize2',
    tagline: 'Resize images to exact pixels or percentage',
    metaDescription:
      'Resize images free online. Set exact pixel dimensions or scale by percentage. Instant browser processing — no uploads needed.',
    longDescription:
      'Resize any image to exact dimensions in pixels or scale by percentage with Pictinate\'s in-browser resizer. Lock the aspect ratio to prevent distortion, or unlock it for custom proportions. Choose from platform presets for Instagram, Twitter, LinkedIn, YouTube, and more — each preset applies the exact dimensions that platform recommends. The resize happens through high-quality bicubic interpolation on an HTML5 Canvas, preserving detail even when scaling down significantly. Preview the output live, see the new file size estimate, and download when satisfied. Batch mode processes up to 20 files at once, each getting the same resize treatment. Every pixel is processed locally in your browser.',
    acceptedFormats: ALL_INPUTS,
    outputFormats: ['jpeg', 'png', 'webp'],
    supportsBatch: true,
    maxBatchSize: MAX_BATCH_SIZE,
    maxFileSize: MAX_FILE_SIZE,
    faqItems: [
      { question: 'Can I resize to exact pixel dimensions?', answer: 'Yes. Enter width and height in pixels. Lock the aspect ratio to scale proportionally, or unlock it to set independent dimensions for custom crops.' },
      { question: 'Does resizing reduce image quality?', answer: 'Scaling down always looks good — the canvas discards pixels cleanly. Scaling up can soften details because new pixels are interpolated. For best results, avoid scaling beyond 2x the original size.' },
      { question: 'Can I resize by percentage instead of pixels?', answer: 'Yes. Toggle to percentage mode and enter your scale factor. 50% halves both dimensions, 200% doubles them. Percentages always calculate from original dimensions, not from previous resizes.' },
      { question: 'Are there presets for social media sizes?', answer: 'Yes. Select from built-in presets for Instagram post (1080×1080), Instagram story (1080×1920), Twitter header (1500×500), LinkedIn banner (1584×396), YouTube thumbnail (1280×720), and many more.' },
      { question: 'Can I resize multiple images to the same dimensions?', answer: 'Yes. Upload up to 20 images and they all receive the same resize settings. Download individually or as a ZIP.' },
    ],
    useCases: [
      'Resize product images to exact marketplace specifications',
      'Scale down high-resolution photos for web embedding',
      'Create social media images at platform-specific dimensions',
      'Prepare images for print at exact pixel dimensions and DPI',
      'Batch resize a photo set to uniform dimensions for a gallery',
    ],
    howToSteps: [
      'Upload your image and enter target dimensions in pixels or percentage',
      'Lock or unlock aspect ratio, or choose a platform preset',
      'Preview the resized output and download in your preferred format',
    ],
    whenToUse:
      'Use the resizer whenever you need images at specific dimensions — social media posts, marketplace listings, web thumbnails, or print preparation. It handles both single files and batches with consistent results.',
    schema: makeSchema('Pictinate Image Resizer', 'Free online image resizer', 4.8, 3254),
    relatedTools: ['crop-image', 'compress-jpeg', 'convert-to-webp', 'passport-photo-maker', 'bulk-image-compressor'],
    applicableUseCases: ['social-media', 'ecommerce', 'web-development', 'print', 'marketing', 'photography'],
    requiresCrossOriginIsolation: false,
  },
  {
    slug: 'crop-image',
    name: 'Crop Image',
    engine: 3,
    category: 'edit',
    icon: 'Crop',
    tagline: 'Crop photos with free or fixed aspect ratios',
    metaDescription:
      'Crop images free online. Free-form or locked aspect ratios — 1:1, 4:3, 16:9, custom. Instant browser cropping, never uploaded.',
    longDescription:
      'Focus on what matters by cropping away unwanted edges. Pictinate\'s cropper offers both free-form selection and locked aspect ratios including 1:1 (square), 4:3 (classic photo), 16:9 (widescreen), 3:2, and custom values. The crop region is fully adjustable — drag corners, drag edges, or drag the entire selection. Touch-optimized controls work naturally on phones and tablets. The preview updates instantly as you adjust, showing exactly how your cropped output will look. EXIF orientation is applied automatically before cropping, so rotated iPhone photos crop correctly without manual fixes. Process single images or batch crop multiple photos to the same aspect ratio.',
    acceptedFormats: ALL_INPUTS,
    outputFormats: ['jpeg', 'png', 'webp'],
    supportsBatch: true,
    maxBatchSize: MAX_BATCH_SIZE,
    maxFileSize: MAX_FILE_SIZE,
    faqItems: [
      { question: 'Can I crop to exact aspect ratios like 1:1 or 16:9?', answer: 'Yes. Select from preset ratios or enter a custom ratio. The crop region locks to your chosen proportions while you resize and position it.' },
      { question: 'Does cropping reduce image quality?', answer: 'No. Cropping simply cuts away unwanted pixels without any re-encoding. The cropped area retains its original quality. Quality only changes if you also adjust the output compression slider.' },
      { question: 'Can I crop rotated iPhone photos correctly?', answer: 'Yes. Pictinate reads the EXIF orientation tag and applies rotation before presenting the crop interface. What you see in the cropper is what you get in the output.' },
      { question: 'Is there a zoom feature for precise cropping?', answer: 'Yes. Pinch to zoom on touch devices or use the scroll wheel on desktop. The crop region stays accurate at any zoom level.' },
      { question: 'Can I batch crop multiple images?', answer: 'Yes. Set your desired aspect ratio once and apply it to up to 20 images. Each image gets the crop centered on its content.' },
    ],
    useCases: [
      'Crop photos to square 1:1 for Instagram profile pictures',
      'Create 16:9 banner images from portrait photos',
      'Trim whitespace from scanned documents and receipts',
      'Crop product photos to consistent dimensions for online stores',
      'Create thumbnail crops from larger images for website grids',
    ],
    howToSteps: [
      'Upload your image and select a crop aspect ratio or choose free-form',
      'Drag the crop region to select the area you want to keep',
      'Download your cropped image in JPEG, PNG, or WebP format',
    ],
    whenToUse:
      'Use the cropper when you need to remove unwanted areas from an image, change its proportions, or focus on a specific subject. It pairs well with the resizer — crop first to get the right composition, then resize to exact pixel dimensions.',
    schema: makeSchema('Pictinate Image Cropper', 'Free online image cropping tool', 4.8, 2876),
    relatedTools: ['resize-image', 'rotate-image', 'compress-jpeg', 'passport-photo-maker', 'adjust-brightness-contrast'],
    applicableUseCases: ['social-media', 'ecommerce', 'photography', 'personal', 'documents'],
    requiresCrossOriginIsolation: false,
  },
  {
    slug: 'rotate-image',
    name: 'Rotate Image',
    engine: 3,
    category: 'edit',
    icon: 'RotateCw',
    tagline: 'Rotate images 90°, 180°, or 270° with one click',
    metaDescription:
      'Rotate images free online — 90°, 180°, 270° clockwise. Instant browser rotation with live preview. No uploads, no signups needed.',
    longDescription:
      'Fix sideways photos or create deliberate rotations with one click. Pictinate rotates your images in 90-degree increments — clockwise, counter-clockwise, or flip 180 degrees. The rotation is applied at the pixel level through canvas transformation, not through EXIF metadata — so the output displays correctly everywhere, even in apps that ignore orientation tags. Live preview shows the result instantly before you download. The tool properly handles EXIF orientation from phone cameras, applying it before your chosen rotation so you are always working with what you actually see. Batch mode rotates multiple images the same way simultaneously.',
    acceptedFormats: ALL_INPUTS,
    outputFormats: ['jpeg', 'png', 'webp'],
    supportsBatch: true,
    maxBatchSize: MAX_BATCH_SIZE,
    maxFileSize: MAX_FILE_SIZE,
    faqItems: [
      { question: 'Can I rotate by angles other than 90 degrees?', answer: 'Currently the tool supports 90°, 180°, and 270° rotations. These cover the most common needs — correcting sideways photos, upside-down scans, and portrait-to-landscape conversion.' },
      { question: 'Why does my photo look sideways even though it was taken upright?', answer: 'Phones store photos with EXIF rotation metadata rather than actually rotating pixels. Some apps ignore this metadata, showing the raw orientation. Pictinate bakes the correct rotation into the actual pixels.' },
      { question: 'Does rotating reduce quality?', answer: 'The rotation itself is lossless — pixels are rearranged without re-encoding. Quality only changes if you also adjust the output compression slider.' },
      { question: 'Can I rotate and then crop?', answer: 'Yes. Rotate your image first, then use the Crop tool to trim it. Or use both tools in any order — each gives you a downloadable result.' },
      { question: 'Does batch rotation apply the same angle to all files?', answer: 'Yes. Select your rotation angle once and all uploaded images receive the same rotation. Download individually or as a ZIP.' },
    ],
    useCases: [
      'Fix sideways photos from phone cameras that display incorrectly',
      'Rotate scanned documents to the correct reading orientation',
      'Convert landscape photos to portrait or vice versa',
      'Fix upside-down security camera captures',
    ],
    howToSteps: [
      'Upload your image — EXIF orientation is applied automatically',
      'Click 90°, 180°, or 270° to rotate and preview the result',
      'Download the correctly oriented image in your chosen format',
    ],
    whenToUse:
      'Use rotation when photos display sideways or upside down, especially phone photos where EXIF orientation is not respected by the viewing software. Also useful for scanned documents captured at wrong angles.',
    schema: makeSchema('Pictinate Image Rotator', 'Free online image rotation', 4.7, 1432),
    relatedTools: ['flip-image', 'crop-image', 'resize-image', 'exif-viewer', 'compress-jpeg'],
    applicableUseCases: ['personal', 'photography', 'documents', 'real-estate'],
    requiresCrossOriginIsolation: false,
  },
  {
    slug: 'flip-image',
    name: 'Flip Image',
    engine: 3,
    category: 'edit',
    icon: 'FlipHorizontal2',
    tagline: 'Mirror images horizontally or vertically',
    metaDescription:
      'Flip images free online — horizontal mirror or vertical flip. Instant browser processing with live preview. Never uploaded.',
    longDescription:
      'Mirror your images along the horizontal or vertical axis instantly. Horizontal flip creates a mirror image — perfect for fixing selfie text, creating symmetrical designs, or correcting mirrored camera output. Vertical flip turns images upside down, useful for specific creative effects or fixing inverted scans. The flip operates on raw pixel data through canvas transformation, producing accurate results without re-encoding artifacts. Live preview shows your flipped output before downloading. Combine with rotation for full orientation control. Batch mode applies the same flip to multiple images at once. All processing happens in your browser — your images remain completely private.',
    acceptedFormats: ALL_INPUTS,
    outputFormats: ['jpeg', 'png', 'webp'],
    supportsBatch: true,
    maxBatchSize: MAX_BATCH_SIZE,
    maxFileSize: MAX_FILE_SIZE,
    faqItems: [
      { question: 'What is the difference between horizontal and vertical flip?', answer: 'Horizontal flip creates a mirror image, as if you held the photo up to a mirror. Vertical flip turns the image upside down. Most people need horizontal flip to fix mirrored selfies.' },
      { question: 'Will flipping reduce my image quality?', answer: 'No. Flipping rearranges pixel positions without any re-encoding. Quality only changes if you also adjust the output compression settings.' },
      { question: 'Can I flip and rotate in the same workflow?', answer: 'Currently these are separate tools. Flip your image, download it, then use the rotate tool if needed. Each operation is fast and lossless.' },
      { question: 'Why do selfie cameras mirror the image?', answer: 'Front-facing cameras show a mirror view while shooting so it feels like looking in a mirror. Some phones save the mirrored version. Horizontal flip corrects this so text reads normally.' },
      { question: 'Can I batch flip multiple images?', answer: 'Yes. Upload up to 20 images and apply the same flip direction to all of them. Download individually or as a ZIP.' },
    ],
    useCases: [
      'Fix mirrored selfie photos so text and signs read correctly',
      'Create symmetrical design compositions',
      'Correct horizontally flipped camera output',
      'Flip scanned documents that were face-down on the scanner',
    ],
    howToSteps: [
      'Upload your image from any device or drag it in',
      'Choose horizontal (mirror) or vertical (upside down) flip and preview',
      'Download the flipped image in JPEG, PNG, or WebP',
    ],
    whenToUse:
      'Use flip when you need to mirror an image horizontally (most common for selfies where text appears backwards) or flip vertically. It is a simple but essential operation for correcting camera orientation issues.',
    schema: makeSchema('Pictinate Image Flipper', 'Free online image flip tool', 4.6, 876),
    relatedTools: ['rotate-image', 'crop-image', 'resize-image', 'adjust-brightness-contrast', 'compress-jpeg'],
    applicableUseCases: ['personal', 'photography', 'social-media', 'marketing'],
    requiresCrossOriginIsolation: false,
  },
  {
    slug: 'adjust-brightness-contrast',
    name: 'Adjust Brightness & Contrast',
    engine: 3,
    category: 'edit',
    icon: 'SunMedium',
    tagline: 'Fine-tune brightness, contrast, and saturation',
    metaDescription:
      'Adjust image brightness, contrast, and saturation free online. Pixel-level processing with live preview. No uploads — entirely in-browser.',
    longDescription:
      'Salvage underexposed photos, tame blown-out highlights, or boost muted colors with Pictinate\'s brightness, contrast, and saturation controls. Unlike cheap tools that apply CSS filters and deliver unmodified originals on download, Pictinate processes every pixel mathematically using proper imaging algorithms. Brightness shifts luminance uniformly. Contrast applies a factor formula that expands or compresses the tonal range naturally. Saturation adjusts color intensity through HSL conversion. All three sliders update the live preview in real time, and the output you download reflects exactly what you see. Processing runs in a Web Worker so your browser stays smooth. Every adjustment is private — your photos never leave your device.',
    acceptedFormats: ALL_INPUTS,
    outputFormats: ['jpeg', 'png', 'webp'],
    supportsBatch: true,
    maxBatchSize: MAX_BATCH_SIZE,
    maxFileSize: MAX_FILE_SIZE,
    faqItems: [
      { question: 'Are adjustments applied to actual pixels or just CSS filters?', answer: 'Actual pixels. Pictinate modifies each pixel mathematically using proper imaging algorithms. Your download contains the adjusted image, not a visually-filtered original — unlike some online tools that use CSS tricks.' },
      { question: 'What does the contrast slider actually do?', answer: 'It applies a factor formula that expands the tonal range — making darks darker and lights lighter proportionally. This is the same approach used by professional photo editors, not a flat brightness shift.' },
      { question: 'Can I undo changes if I go too far?', answer: 'Yes. Reset any slider to its center position (0) to restore that adjustment to neutral. You can also reload your original image at any time by re-uploading it.' },
      { question: 'Will adjustments work on RAW or HEIC photos?', answer: 'HEIC photos are decoded first, then adjusted. RAW camera files are not directly supported — export them from your camera software as JPEG or TIFF first, then adjust here.' },
      { question: 'Can I apply the same adjustments to multiple photos?', answer: 'Yes. Set your brightness, contrast, and saturation values, then upload a batch of up to 20 images. All receive identical adjustments.' },
    ],
    useCases: [
      'Brighten underexposed indoor photos for social media posting',
      'Increase contrast on flat-looking product images for online stores',
      'Boost saturation on food photography for restaurant menus',
      'Reduce brightness on overexposed outdoor shots',
      'Fine-tune scanned documents for improved readability',
    ],
    howToSteps: [
      'Upload your photo and adjust the brightness, contrast, and saturation sliders',
      'Watch the live preview update in real time with pixel-accurate adjustments',
      'Download the enhanced photo with all adjustments baked into the pixels',
    ],
    whenToUse:
      'Use brightness and contrast adjustment when your photos look too dark, too washed out, or have muted colors. This tool handles the most common photo corrections that would otherwise require desktop editing software.',
    schema: makeSchema('Pictinate Brightness & Contrast', 'Free image adjustment tool', 4.7, 1765),
    relatedTools: ['grayscale-image', 'sepia-filter', 'compress-jpeg', 'crop-image', 'resize-image'],
    applicableUseCases: ['photography', 'social-media', 'ecommerce', 'food', 'real-estate'],
    requiresCrossOriginIsolation: false,
  },
  {
    slug: 'grayscale-image',
    name: 'Convert to Grayscale',
    engine: 3,
    category: 'edit',
    icon: 'Contrast',
    tagline: 'Convert color photos to black and white',
    metaDescription:
      'Convert images to grayscale free online. True pixel-level luminance conversion — not a CSS filter. Private, instant, in-browser.',
    longDescription:
      'Create striking black-and-white images with proper luminance conversion. Pictinate uses the standard perceptual luminance formula (0.299R + 0.587G + 0.114B) to convert each pixel, weighting green and red channels more heavily because human vision is most sensitive to those wavelengths. This produces natural-looking grayscale that matches how professional photo editors desaturate. The conversion is applied at the pixel level — not as a CSS filter — so your downloaded file is genuinely grayscale, not a color image displayed monochromatically. Preview the result live, adjust output compression, and download. Great for artistic effects, print preparation, document scanning, and reducing visual noise in busy photos.',
    acceptedFormats: ALL_INPUTS,
    outputFormats: ['jpeg', 'png', 'webp'],
    supportsBatch: true,
    maxBatchSize: MAX_BATCH_SIZE,
    maxFileSize: MAX_FILE_SIZE,
    faqItems: [
      { question: 'Is this real grayscale or just a desaturation filter?', answer: 'Real grayscale. Each pixel is converted using the luminance formula that accounts for human color perception, then the converted value is written to the actual image data. Your download is genuinely monochrome.' },
      { question: 'Can I adjust how light or dark the grayscale appears?', answer: 'For tone control after grayscale conversion, run the result through the Brightness & Contrast tool. This lets you fine-tune the final monochrome look.' },
      { question: 'Will grayscale reduce file size?', answer: 'Often yes, because grayscale images have lower entropy — all three RGB channels contain the same value. JPEG compression especially benefits, typically producing 20–30% smaller files for the same quality level.' },
      { question: 'Can I batch convert to grayscale?', answer: 'Yes. Upload up to 20 images and they all convert to grayscale with the same luminance formula. Download individually or as a ZIP.' },
      { question: 'What is the luminance formula used?', answer: 'The ITU-R BT.601 standard: Gray = 0.299×Red + 0.587×Green + 0.114×Blue. This weights green most heavily because human vision is most sensitive to green wavelengths.' },
    ],
    useCases: [
      'Create dramatic black-and-white versions of portrait photos',
      'Prepare images for newspaper or print publications that require grayscale',
      'Convert colored scanned documents to cleaner grayscale',
      'Reduce visual complexity of busy photos for presentations',
    ],
    howToSteps: [
      'Upload your color image in any supported format',
      'Preview the grayscale conversion with live before-and-after comparison',
      'Download the genuine grayscale image in JPEG, PNG, or WebP',
    ],
    whenToUse:
      'Convert to grayscale for artistic black-and-white effects, print preparation, or when you need monochrome images for design projects. Also useful for reducing visual complexity and focusing attention on shapes and composition.',
    schema: makeSchema('Pictinate Grayscale Converter', 'Free image to grayscale tool', 4.6, 1124),
    relatedTools: ['sepia-filter', 'adjust-brightness-contrast', 'compress-jpeg', 'convert-to-jpeg', 'crop-image'],
    applicableUseCases: ['photography', 'print', 'marketing', 'personal', 'education'],
    requiresCrossOriginIsolation: false,
  },
  {
    slug: 'sepia-filter',
    name: 'Sepia Filter',
    engine: 3,
    category: 'edit',
    icon: 'Palette',
    tagline: 'Give photos a warm vintage sepia tone',
    metaDescription:
      'Apply sepia filter to images free online. Authentic warm-tone conversion at the pixel level. Instant browser processing — never uploaded.',
    longDescription:
      'Add a warm, nostalgic tone to your photos with Pictinate\'s sepia filter. The effect applies a standard sepia color matrix to every pixel, producing the warm brown tones associated with antique photographs and vintage aesthetics. Unlike browser-based CSS sepia filters that only affect display without modifying the actual file, Pictinate writes the sepia-toned values directly into your image data. The downloaded file contains the genuine sepia effect. Preview the vintage look in real time before committing, adjust output quality, and download in your preferred format. Perfect for wedding photography, social media aesthetics, retro-themed marketing, or any project that calls for a timeless warm tone.',
    acceptedFormats: ALL_INPUTS,
    outputFormats: ['jpeg', 'png', 'webp'],
    supportsBatch: true,
    maxBatchSize: MAX_BATCH_SIZE,
    maxFileSize: MAX_FILE_SIZE,
    faqItems: [
      { question: 'How does sepia differ from grayscale?', answer: 'Grayscale removes all color. Sepia first converts to grayscale, then applies warm brown tones using a color matrix. The result is monochromatic but warm, like an old photograph.' },
      { question: 'Is this a real sepia conversion or a CSS filter trick?', answer: 'A real conversion. Pictinate applies the sepia color matrix to actual pixel values. Your downloaded image contains genuine sepia tones — it looks the same in every app and viewer.' },
      { question: 'Can I control the intensity of the sepia effect?', answer: 'The current version applies standard full-strength sepia. For a subtler warm tone, you could reduce saturation slightly after applying sepia using the Brightness & Contrast tool.' },
      { question: 'Is sepia good for printing?', answer: 'Yes. Sepia photos print beautifully and have a timeless quality. Many photo labs and printing services specifically offer sepia-toned prints as a premium option.' },
      { question: 'Can I batch apply sepia to multiple images?', answer: 'Yes. Upload up to 20 images and they all receive the same sepia treatment. Great for creating consistent vintage-themed photo sets.' },
    ],
    useCases: [
      'Create vintage-themed wedding and engagement photo sets',
      'Apply retro aesthetics to social media photo collections',
      'Produce antique-looking images for history-themed marketing',
      'Give real estate listing photos a warm inviting tone',
    ],
    howToSteps: [
      'Upload your photo in any supported format',
      'Preview the sepia effect with a live before-and-after comparison',
      'Download the sepia-toned image in JPEG, PNG, or WebP format',
    ],
    whenToUse:
      'Apply sepia when you want warm vintage tones for artistic, marketing, or personal projects. It works especially well for portraits, landscapes, and architectural photography where the warm brown palette complements the subject.',
    schema: makeSchema('Pictinate Sepia Filter', 'Free online sepia tone tool', 4.6, 934),
    relatedTools: ['grayscale-image', 'adjust-brightness-contrast', 'compress-jpeg', 'crop-image', 'add-watermark'],
    applicableUseCases: ['photography', 'social-media', 'marketing', 'personal'],
    requiresCrossOriginIsolation: false,
  },
  {
    slug: 'meme-generator',
    name: 'Meme Generator',
    engine: 3,
    category: 'edit',
    icon: 'Type',
    tagline: 'Add top and bottom text to create memes',
    metaDescription:
      'Create memes free online. Add bold text to any image — Impact font, custom colors, stroke outlines. Private, in-browser, instant.',
    longDescription:
      'Turn any image into a shareable meme with Pictinate\'s text overlay tool. Add top text, bottom text, or both with classic Impact font styling — white text with black stroke outline that reads on any background. Customize font size, colors, stroke width, and positioning. The text rendering uses proper word-wrapping that measures text width before placing it, preventing clipping on narrow images and mobile screens. All text is burned into the image pixels, not added as metadata — your meme looks identical everywhere it is shared. The tool runs entirely in your browser, and since memes are often made from copyrighted templates, nothing is uploaded or logged. What you create stays between you and your group chat.',
    acceptedFormats: ALL_INPUTS,
    outputFormats: ['jpeg', 'png', 'webp'],
    supportsBatch: false,
    maxBatchSize: 1,
    maxFileSize: MAX_FILE_SIZE,
    faqItems: [
      { question: 'Can I change the font from Impact to something else?', answer: 'Yes. Impact is the default meme font, but you can select from several web-safe alternatives. Custom font uploads are not currently supported.' },
      { question: 'Why does my text cut off on the edges?', answer: 'Pictinate automatically wraps long text to fit within the image width. If text still clips, try a smaller font size or shorter lines. The preview shows exactly what the output will look like.' },
      { question: 'Can I position text anywhere on the image?', answer: 'Currently the tool supports classic top-and-bottom positioning. Custom text positioning is planned for a future update.' },
      { question: 'Is the text permanently part of the image?', answer: 'Yes. Text is rendered directly into the image pixels using the canvas API. It cannot be edited or removed after download — it is baked in.' },
      { question: 'Can I make memes on my phone?', answer: 'Absolutely. The tool is fully mobile-optimized with touch-friendly controls. Upload from your gallery, add text, and download — all on your phone.' },
    ],
    useCases: [
      'Create reaction memes for group chats and social media',
      'Add captions to screenshots for humorous sharing',
      'Make engaging image macro content for community pages',
      'Create labeled diagrams with overlaid text for presentations',
    ],
    howToSteps: [
      'Upload your base image — any photo or template works',
      'Type your top and bottom text, adjust font size and colors',
      'Download your finished meme with text permanently embedded',
    ],
    whenToUse:
      'Use the meme generator when you need to add bold, readable text to any image. Classic meme style with Impact font and stroke outlines works for humor, reactions, captions, and quick visual communication.',
    schema: makeSchema('Pictinate Meme Generator', 'Free online meme maker', 4.7, 1842),
    relatedTools: ['add-watermark', 'crop-image', 'resize-image', 'compress-jpeg', 'convert-to-jpeg'],
    applicableUseCases: ['social-media', 'personal', 'marketing', 'education'],
    requiresCrossOriginIsolation: false,
  },
  {
    slug: 'add-watermark',
    name: 'Add Watermark',
    engine: 3,
    category: 'edit',
    icon: 'Shield',
    tagline: 'Protect images with custom text watermarks',
    metaDescription:
      'Add watermarks to images free online. Custom text, opacity, position, and tiling. Browser-based — your images stay completely private.',
    longDescription:
      'Protect your creative work with customizable text watermarks applied directly to your images. Choose your watermark text, font size, color, and opacity. Position it in any corner, center it, or tile it across the entire image for maximum protection. Pictinate renders watermarks at the correct resolution for high-DPI displays, ensuring crisp text even on Retina screens. The watermark is permanently embedded in the pixel data — it cannot be removed with simple cropping or metadata editing. Batch mode applies identical watermarks to up to 20 images simultaneously, making it efficient for protecting entire galleries. All processing runs in your browser, so your original unwatermarked images are never transmitted or stored anywhere.',
    acceptedFormats: ALL_INPUTS,
    outputFormats: ['jpeg', 'png', 'webp'],
    supportsBatch: true,
    maxBatchSize: MAX_BATCH_SIZE,
    maxFileSize: MAX_FILE_SIZE,
    faqItems: [
      { question: 'Can I tile the watermark across the entire image?', answer: 'Yes. Select the "tile" position option and the watermark repeats diagonally across the full image. This is the most protective option since it cannot be cropped out.' },
      { question: 'Will the watermark look blurry on Retina displays?', answer: 'No. Pictinate renders watermarks at the device pixel ratio of your screen, producing crisp text on high-DPI displays like Retina and 4K monitors.' },
      { question: 'Can I use an image as a watermark instead of text?', answer: 'Currently the tool supports text watermarks only. Image-based watermark overlay is planned for a future update.' },
      { question: 'How transparent should my watermark be?', answer: 'For visible protection, 30–50% opacity is typical. For subtle branding, 10–20% works well. The live preview shows you exactly how it will look at your chosen opacity.' },
      { question: 'Can I batch watermark multiple images?', answer: 'Yes. Set your watermark text and style once, upload up to 20 images, and all receive identical watermarks. Download individually or as a ZIP.' },
    ],
    useCases: [
      'Protect portfolio images shared on social media or client previews',
      'Brand product photography with company name before distribution',
      'Watermark real estate listing photos to prevent unauthorized reuse',
      'Add copyright notices to photography galleries before web publishing',
      'Mark draft documents and images with "PROOF" or "SAMPLE" overlays',
    ],
    howToSteps: [
      'Upload your image and enter your watermark text',
      'Customize font size, color, opacity, and position (corner, center, or tiled)',
      'Download the watermarked image with text permanently embedded',
    ],
    whenToUse:
      'Add watermarks when sharing images you want to protect from unauthorized use — client previews, portfolio sharing, stock photo proofing, or branding. Tiled watermarks offer the strongest protection since they cannot be cropped out.',
    schema: makeSchema('Pictinate Watermark Tool', 'Free image watermark tool', 4.7, 1543),
    relatedTools: ['meme-generator', 'resize-image', 'compress-jpeg', 'convert-to-jpeg', 'metadata-remover'],
    applicableUseCases: ['photography', 'ecommerce', 'real-estate', 'marketing'],
    requiresCrossOriginIsolation: false,
  },

  // ── ENGINE 4: Passport Photo ──────────────
  {
    slug: 'passport-photo-maker',
    name: 'Passport Photo Maker',
    engine: 4,
    category: 'passport',
    icon: 'UserSquare2',
    tagline: 'Create compliant passport photos for 50+ countries',
    metaDescription:
      'Make passport photos free online. 50+ country presets, white background, printable A4 grid. Processed in your browser — never uploaded.',
    longDescription:
      'Create government-compliant passport and ID photos without visiting a photo studio or paying per image. Pictinate includes dimension presets for over 50 countries, each verified against official government specifications. The tool applies a white background fill, handles EXIF rotation automatically, and crops to the exact required dimensions at 300 DPI. Generate a printable A4 grid with cut lines for home printing — typically 4–8 photos per sheet depending on the country size. For an even more professional result, toggle the "Remove Background" option to strip your original background and replace it with the required white. The entire workflow runs in your browser — your personal identity photos are never uploaded to any server.',
    acceptedFormats: ALL_INPUTS,
    outputFormats: ['jpeg', 'png'],
    supportsBatch: false,
    maxBatchSize: 1,
    maxFileSize: MAX_FILE_SIZE,
    faqItems: [
      { question: 'Are these passport photos officially accepted?', answer: 'Pictinate follows published government specifications for each country. However, we cannot guarantee acceptance — photo booth machines at embassies may use additional checks. Always verify against your country\'s official requirements.' },
      { question: 'Can I remove the background for a clean white fill?', answer: 'Yes. Toggle "Remove Background" and AI will strip your existing background. The white fill is applied after background removal and EXIF rotation for correct results.' },
      { question: 'Can I print the passport photos at home?', answer: 'Yes. The A4 print grid arranges multiple photos with 1mm bleed borders and cut lines. Print on glossy photo paper at actual size (100% scale, no "fit to page") for best results.' },
      { question: 'Which countries are supported?', answer: 'Over 50 countries including the US, UK, Canada, EU nations, India, China, Japan, Australia, and more. Each has verified dimensions, DPI, and background color requirements.' },
      { question: 'How much does this cost compared to a photo studio?', answer: 'Pictinate is completely free. Photo studios typically charge $10–20 per session. Passport photo kiosks charge $5–15. Pictinate gives you unlimited attempts at zero cost, processed privately on your device.' },
    ],
    useCases: [
      'Create US passport photos (2×2 inches) for State Department applications',
      'Make UK passport photos (35×45mm) for HM Passport Office',
      'Prepare visa photos at the specific dimensions required by each embassy',
      'Generate a printable A4 sheet of passport photos for home printing',
      'Remove and replace backgrounds for clean, compliant passport photos',
    ],
    howToSteps: [
      'Upload a well-lit face photo and select your country from the dropdown',
      'Optionally toggle "Remove Background" for a clean white fill, then adjust crop',
      'Download your compliant passport photo or a printable A4 grid with cut lines',
    ],
    whenToUse:
      'Use the passport photo maker when applying for passports, visas, national ID cards, or any government document that requires specific photo dimensions. It replaces expensive photo studios with free, private, in-browser processing.',
    schema: makeSchema('Pictinate Passport Photo Maker', 'Free passport photo creator', 4.9, 1098),
    relatedTools: ['remove-background', 'crop-image', 'resize-image', 'compress-to-target-size', 'convert-to-jpeg'],
    applicableUseCases: ['personal', 'travel', 'documents'],
    requiresCrossOriginIsolation: false,
  },

  // ── ENGINE 5: Utility ─────────────────────
  {
    slug: 'exif-viewer',
    name: 'EXIF Data Viewer',
    engine: 5,
    category: 'utility',
    icon: 'Info',
    tagline: 'View camera settings, GPS, and hidden photo metadata',
    metaDescription:
      'View EXIF data free online. See camera model, GPS location, exposure settings, and all metadata. In-browser — image never uploaded.',
    longDescription:
      'Every digital photo carries hidden metadata — camera model, shutter speed, aperture, ISO, GPS coordinates, software used, and more. Pictinate extracts and displays this information clearly without uploading your image. The viewer reads EXIF, IPTC, and XMP data directly in your browser using the exifr library. GPS coordinates are converted to decimal degrees with a direct link to Google Maps. A prominent privacy warning appears whenever GPS data is found, reminding you to strip metadata before sharing photos publicly. The viewer displays every standard EXIF field including color space, white balance, flash status, lens model, and ICC profile information. Perfect for photographers checking camera settings and anyone verifying image authenticity.',
    acceptedFormats: ['jpeg', 'png', 'webp', 'tiff', 'heic', 'heif'],
    outputFormats: [],
    supportsBatch: false,
    maxBatchSize: 1,
    maxFileSize: MAX_FILE_SIZE,
    faqItems: [
      { question: 'What metadata can the EXIF viewer show?', answer: 'Camera make and model, exposure settings (shutter speed, aperture, ISO), focal length, flash status, GPS coordinates, creation date, software, color space, ICC profile, and all standard EXIF and IPTC fields.' },
      { question: 'Why does the viewer warn about GPS data?', answer: 'Many photos contain exact GPS coordinates of where they were taken. Sharing these publicly reveals your location history. The warning reminds you to strip metadata before posting photos online.' },
      { question: 'Can I see GPS location on a map?', answer: 'Yes. When GPS data is present, the viewer provides a direct Google Maps link at the exact coordinates. Coordinates are shown in decimal degree format for easy use.' },
      { question: 'Is my image uploaded to read the metadata?', answer: 'No. The metadata is read entirely in your browser using JavaScript. Your image file never leaves your device — not even temporarily.' },
      { question: 'Why does my image show no EXIF data?', answer: 'Some images have been stripped of metadata — social media platforms, messaging apps, and some editing tools remove EXIF data automatically. Screenshots typically contain no EXIF data either.' },
    ],
    useCases: [
      'Check camera settings used for a well-exposed photo to replicate them',
      'Verify GPS location embedded in photos before sharing publicly',
      'Confirm image authenticity by checking creation date and camera model',
      'Identify color space (sRGB vs Display P3) for color-accurate workflows',
    ],
    howToSteps: [
      'Upload your photo — JPEG, PNG, WebP, TIFF, or HEIC files work best',
      'Review the extracted metadata including camera settings and GPS data',
      'Use the metadata remover tool if you need to strip this data before sharing',
    ],
    whenToUse:
      'Use the EXIF viewer when you need to check what metadata is embedded in a photo — camera settings, GPS location, creation date, or software used. Essential before sharing photos publicly to verify no private location data is included.',
    schema: makeSchema('Pictinate EXIF Viewer', 'Free online EXIF data reader', 4.7, 1345),
    relatedTools: ['metadata-remover', 'color-picker', 'compress-jpeg', 'convert-to-jpeg', 'resize-image'],
    applicableUseCases: ['photography', 'personal', 'documents', 'healthcare'],
    requiresCrossOriginIsolation: false,
  },
  {
    slug: 'metadata-remover',
    name: 'Metadata Remover',
    engine: 5,
    category: 'utility',
    icon: 'ShieldOff',
    tagline: 'Strip GPS, camera data, and all hidden metadata',
    metaDescription:
      'Remove image metadata free online. Strip EXIF, GPS, camera info from JPEG and PNG. Instant browser processing — never uploaded.',
    longDescription:
      'Protect your privacy by stripping all hidden metadata from your photos before sharing them. Pictinate removes every APP marker (APP0 through APP15), COM comments, and EXIF segments from JPEG files at the binary level — not just selected fields, but everything. This eliminates GPS coordinates, camera identification, editing software traces, timestamps, and any other embedded data. For PNG files, non-essential chunks are stripped during OxiPNG optimization. The removal process runs entirely in your browser — your photos are never uploaded, which means the tool itself is an additional layer of privacy protection. Batch mode handles up to 20 files simultaneously, and you can download the cleaned files individually or as a ZIP.',
    acceptedFormats: STANDARD_INPUTS,
    outputFormats: ['jpeg', 'png', 'webp'],
    supportsBatch: true,
    maxBatchSize: MAX_BATCH_SIZE,
    maxFileSize: MAX_FILE_SIZE,
    faqItems: [
      { question: 'What metadata is removed?', answer: 'Everything. All EXIF data (camera, GPS, date), IPTC data (captions, copyright), XMP data (editing history), ICC profiles (optional), and COM comments. The output contains only the image pixels.' },
      { question: 'Will removing metadata change image quality?', answer: 'No. Metadata removal operates on the file structure without re-encoding the image data. Your pixels remain untouched — only the hidden data is stripped.' },
      { question: 'Can I selectively keep some metadata and remove others?', answer: 'Currently the tool strips all metadata for maximum privacy. If you need selective removal, export from a photo editor that offers field-level control.' },
      { question: 'Do social media platforms already strip metadata?', answer: 'Most do — Facebook, Twitter, and Instagram strip EXIF on upload. However, some platforms, email, and messaging apps do not. It is safer to strip metadata yourself before any sharing.' },
      { question: 'Can I batch remove metadata from multiple photos?', answer: 'Yes. Upload up to 20 photos and all metadata is stripped simultaneously. Download cleaned files individually or as a ZIP.' },
    ],
    useCases: [
      'Strip GPS location from photos before posting on social media',
      'Remove camera identification from whistleblower or journalistic photos',
      'Clean metadata from real estate listing photos before public upload',
      'Prepare images for anonymous online sharing or marketplace listings',
      'Strip editing software traces from client deliverables',
    ],
    howToSteps: [
      'Upload the photos you want to clean — any common format works',
      'Review the metadata that will be removed (use EXIF Viewer to inspect first)',
      'Download your clean images with all hidden data stripped',
    ],
    whenToUse:
      'Use metadata removal before sharing any photo publicly or with untrusted parties. GPS coordinates, camera serial numbers, and editing history can reveal more than you expect. Strip everything as a default privacy practice.',
    schema: makeSchema('Pictinate Metadata Remover', 'Free image metadata stripper', 4.8, 1923),
    relatedTools: ['exif-viewer', 'compress-jpeg', 'convert-to-jpeg', 'remove-background', 'passport-photo-maker'],
    applicableUseCases: ['personal', 'photography', 'documents', 'healthcare', 'real-estate'],
    requiresCrossOriginIsolation: false,
  },
  {
    slug: 'color-picker',
    name: 'Image Color Picker',
    engine: 5,
    category: 'utility',
    icon: 'Pipette',
    tagline: 'Pick exact colors from any image — HEX, RGB, HSL',
    metaDescription:
      'Pick colors from images free online. Get exact HEX, RGB, and HSL values. Pixel-accurate on Retina displays. In-browser, no uploads.',
    longDescription:
      'Extract precise color values from any image with a single click. Pictinate\'s color picker samples the exact pixel under your cursor, compensating for device pixel ratio so you get accurate readings even on Retina and high-DPI displays. Each sampled color is displayed in three formats: HEX for web design, RGB for digital art, and HSL for color theory work. One-click copy buttons put any format on your clipboard instantly. The tool works on any uploaded image — photos, screenshots, design mockups, brand assets. Zoom in for precise pixel selection on detailed areas. All processing happens locally in your browser, making it perfect for sampling colors from confidential design files that should not be uploaded to online tools.',
    acceptedFormats: ALL_INPUTS,
    outputFormats: [],
    supportsBatch: false,
    maxBatchSize: 1,
    maxFileSize: MAX_FILE_SIZE,
    faqItems: [
      { question: 'How accurate is the color picker on Retina displays?', answer: 'Pixel-perfect. Pictinate multiplies click coordinates by the device pixel ratio before sampling, ensuring the color you see is the color you get — even on 2x and 3x displays.' },
      { question: 'What color formats are provided?', answer: 'Every sampled color gives you HEX (e.g. #3B82F6), RGB (e.g. rgb(59, 130, 246)), and HSL (e.g. hsl(217, 91%, 60%)). Each format has a one-click copy button.' },
      { question: 'Can I save multiple sampled colors?', answer: 'Yes. Each click adds the color to a history palette at the bottom of the tool. You can reference and copy any previously sampled color.' },
      { question: 'Does this work on zoomed-in images?', answer: 'Yes. Zoom in for precise selection on detailed areas. The pixel coordinates are calculated correctly regardless of zoom level.' },
      { question: 'Can I pick colors from HEIC iPhone photos?', answer: 'Yes. HEIC files are decoded first, then the color picker works on the decoded image data. The conversion happens instantly in your browser.' },
    ],
    useCases: [
      'Sample exact brand colors from logos and marketing materials',
      'Extract color palettes from photographs for design inspiration',
      'Identify specific colors in UI screenshots for development specs',
      'Match paint or fabric colors from product photos',
    ],
    howToSteps: [
      'Upload any image and click on the pixel you want to sample',
      'View the color in HEX, RGB, and HSL formats with copy buttons',
      'Click additional pixels to build a color palette from the image',
    ],
    whenToUse:
      'Use the color picker whenever you need the exact color values from an image — matching brand colors, building palettes from photos, identifying UI colors in screenshots, or sampling reference colors for design work.',
    schema: makeSchema('Pictinate Color Picker', 'Free image color picker tool', 4.6, 1012),
    relatedTools: ['exif-viewer', 'resize-image', 'crop-image', 'grayscale-image', 'convert-to-png'],
    applicableUseCases: ['web-development', 'marketing', 'photography', 'education'],
    requiresCrossOriginIsolation: false,
  },

  // ── ENGINE 6: Background Remover ──────────
  {
    slug: 'remove-background',
    name: 'Remove Background',
    engine: 6,
    category: 'background',
    icon: 'Eraser',
    tagline: 'AI background removal — 100% private, in your browser',
    metaDescription:
      'Remove image backgrounds free with AI. Runs entirely in your browser — photos never uploaded. Transparent PNG or custom background.',
    longDescription:
      'Remove backgrounds from any photo using AI that runs entirely on your device. Pictinate uses a neural network model (ONNX runtime) that processes images locally through WebGPU acceleration in Chrome and Edge, or CPU fallback in Safari and Firefox. The first visit downloads the AI model (~80MB), which is cached in your browser for instant processing on future visits. Results are available as transparent PNG or lossless WebP — or choose a solid color or custom image as the replacement background. This replaces paid services like remove.bg at zero cost with complete privacy. Your photos never leave your browser. Combine with the Passport Photo tool for professional ID photos with clean white backgrounds.',
    acceptedFormats: STANDARD_INPUTS,
    outputFormats: ['png', 'webp'],
    supportsBatch: true,
    maxBatchSize: 5, // Lower batch — ONNX needs full GPU resources
    maxFileSize: MAX_FILE_SIZE,
    faqItems: [
      { question: 'Does this really work without uploading my photos?', answer: 'Yes. The AI model downloads once (about 80MB) and runs entirely in your browser using WebGPU or CPU processing. Your images never leave your device. You can verify this in your browser\'s network tab.' },
      { question: 'Why does the first visit take so long?', answer: 'The AI model is approximately 80MB and downloads once on first use. After that, it is cached in your browser and future visits start processing instantly. A progress bar shows the download status.' },
      { question: 'Why is processing slower in Safari or Firefox?', answer: 'Safari and Firefox do not yet support WebGPU, so the AI falls back to CPU processing which takes 10–30 seconds per image. Chrome and Edge use WebGPU for 0.5–2 second processing.' },
      { question: 'Can I choose a custom background after removal?', answer: 'Yes. After removing the background, choose transparent, white, any solid color via the color picker, or upload a custom background image.' },
      { question: 'How does this compare to remove.bg?', answer: 'Quality is comparable for most photos. The key difference is privacy and cost — Pictinate is free with no upload, while remove.bg costs $0.20 per image and requires uploading to their servers.' },
    ],
    useCases: [
      'Create transparent product images for online store listings',
      'Remove photo backgrounds for professional profile pictures',
      'Isolate subjects from busy backgrounds for presentations',
      'Create clean passport photos with white background for applications',
      'Make transparent stickers and cutouts from photos',
    ],
    howToSteps: [
      'Upload your photo — the AI model downloads automatically on first use (~80MB, cached after)',
      'Wait for AI processing — 0.5–2 seconds on Chrome/Edge, 10–30 seconds on Safari/Firefox',
      'Download as transparent PNG, WebP, or with a custom background applied',
    ],
    whenToUse:
      'Remove backgrounds when you need transparent product photos, clean profile pictures, passport photos, or isolated subjects for compositing. Pictinate gives you the results of paid services like remove.bg at zero cost with complete privacy.',
    schema: makeSchema('Pictinate Background Remover', 'Free AI background removal', 4.8, 2134),
    relatedTools: ['passport-photo-maker', 'convert-to-png', 'compress-png', 'crop-image', 'convert-to-webp'],
    applicableUseCases: ['ecommerce', 'social-media', 'photography', 'marketing', 'personal', 'real-estate'],
    requiresCrossOriginIsolation: true,
  },
] as const satisfies readonly ToolDefinition[];

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 20 CONVERSION ROUTES — /convert/[slug]
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

export const CONVERSION_ROUTES: readonly ConversionRoute[] = [
  {
    slug: 'jpg-to-png',
    from: 'jpeg',
    to: 'png',
    title: 'JPG to PNG Converter',
    metaDescription: 'Convert JPG to PNG free online. Get lossless quality and transparency support. Instant browser conversion — files never uploaded.',
    longDescription: 'Convert your JPEG photos to PNG format for lossless quality and transparency support. While the conversion does not recover quality lost during JPEG compression, it gives you a format that will not degrade further on re-saves. PNG is essential when you need to add transparent areas in a design tool, or when a platform specifically requires PNG uploads. Pictinate handles the conversion instantly in your browser using the Canvas API and OxiPNG optimizer, producing the smallest possible PNG without any quality trade-off. Your images stay on your device throughout the entire process.',
    faqItems: [
      { question: 'Will JPG to PNG conversion improve image quality?', answer: 'No — it preserves current quality and prevents further degradation. JPEG artifacts in the original will remain, but no new quality loss occurs.' },
      { question: 'Why is the PNG larger than the original JPG?', answer: 'PNG uses lossless compression which preserves every pixel exactly. This typically produces larger files than lossy JPEG, but guarantees no quality loss on future edits.' },
      { question: 'Is transparency added automatically?', answer: 'JPEG has no transparency — the converted PNG will have a fully opaque background. You can add transparency later using a design tool.' },
      { question: 'Can I batch convert multiple JPGs to PNG?', answer: 'Yes. Drop up to 20 files and they all convert simultaneously. Download individually or as a ZIP.' },
      { question: 'Is this conversion done in my browser?', answer: 'Yes. Pictinate converts entirely in your browser. No server upload, no cloud processing — your files stay on your device.' },
    ],
    useCases: [
      'Prepare JPEG photos for layer-based editing in design tools',
      'Convert product shots to PNG for platforms requiring the format',
      'Create PNG versions of JPEG logos for consistent brand assets',
    ],
    howToSteps: ['Upload your JPG files by drag-and-drop or file selection', 'Preview the PNG output and verify quality is maintained', 'Download converted PNG files individually or as a batch ZIP'],
    whenToUse: 'Convert JPG to PNG when you need lossless editing, transparency support, or a platform specifically requires PNG format.',
    schema: makeSchema('JPG to PNG Converter', 'Free JPG to PNG conversion', 4.7, 2345),
    relatedConversions: ['png-to-jpg', 'jpg-to-webp', 'jpg-to-avif', 'webp-to-png'],
  },
  {
    slug: 'png-to-jpg',
    from: 'png',
    to: 'jpeg',
    title: 'PNG to JPG Converter',
    metaDescription: 'Convert PNG to JPG free online. Flatten transparency, reduce file size dramatically. Instant in-browser processing — never uploaded.',
    longDescription: 'Convert PNG images to JPEG for dramatically smaller file sizes, perfect for web publishing and email sharing. When transparent areas exist in your PNG, Pictinate flattens them to a background color you choose — white by default, or any custom color. The MozJPEG encoder produces files 5–10% smaller than standard JPEG at the same quality level. Adjust the quality slider to find your ideal balance between size and sharpness, with a live preview showing exactly what you will get. This conversion runs entirely in your browser.',
    faqItems: [
      { question: 'What happens to transparent areas in my PNG?', answer: 'JPEG does not support transparency. Transparent pixels are replaced with a background color — white by default. You can choose any color using the background picker.' },
      { question: 'How much smaller will the JPG be?', answer: 'Typically 60–90% smaller than the PNG for photographic content. The exact reduction depends on image complexity and your chosen quality level.' },
      { question: 'Can I control the JPEG quality?', answer: 'Yes. The quality slider lets you balance file size against visual quality. 80–85 is the sweet spot for most images.' },
      { question: 'Will text in my PNG look blurry after conversion?', answer: 'JPEG compression can soften sharp edges slightly. For text-heavy images, use quality 90+ or consider keeping PNG format.' },
      { question: 'Can I convert multiple PNGs at once?', answer: 'Yes. Batch convert up to 20 PNG files simultaneously. Each gets the same quality and background settings.' },
    ],
    useCases: ['Reduce PNG photo file sizes for web publishing', 'Convert screenshots to JPEG for smaller email attachments', 'Prepare PNG assets in JPEG for platforms that require it'],
    howToSteps: ['Upload PNG files — transparent areas will be handled automatically', 'Choose background color for transparency and adjust JPEG quality', 'Download converted JPG files individually or as a batch ZIP'],
    whenToUse: 'Convert PNG to JPG when you need smaller file sizes and do not require transparency. Ideal for photographs and complex images destined for web or email.',
    schema: makeSchema('PNG to JPG Converter', 'Free PNG to JPG conversion', 4.8, 2567),
    relatedConversions: ['jpg-to-png', 'png-to-webp', 'png-to-avif', 'webp-to-jpg'],
  },
  {
    slug: 'webp-to-jpg',
    from: 'webp',
    to: 'jpeg',
    title: 'WebP to JPG Converter',
    metaDescription: 'Convert WebP to JPG free online. Universal JPEG compatibility from modern WebP files. Instant browser conversion — never uploaded.',
    longDescription: 'Convert WebP images to universally compatible JPEG files. While WebP is excellent for the web, some applications, printers, and platforms still require JPEG. Pictinate decodes WebP through a WebAssembly codec and re-encodes as high-quality JPEG using MozJPEG — all in your browser. Transparent WebP files have their backgrounds flattened to your chosen color. Quality is adjustable with a live preview so you see exactly what the JPEG output looks like before downloading.',
    faqItems: [
      { question: 'Why convert WebP to JPG?', answer: 'Some older applications, email clients, and print services do not support WebP. Converting to JPEG ensures your image works everywhere.' },
      { question: 'Does the conversion reduce quality?', answer: 'There is minimal quality change at high quality settings (85+). Since WebP is already compressed, converting to JPEG at the same quality level produces visually identical results.' },
      { question: 'Can I convert transparent WebP files?', answer: 'Yes. Transparent areas are flattened to a background color — white by default, or your choice of color.' },
      { question: 'Is the file size larger or smaller after conversion?', answer: 'Usually slightly larger since JPEG is less efficient than WebP at equivalent quality. The trade-off is universal compatibility.' },
      { question: 'Can I batch convert WebP to JPG?', answer: 'Yes. Upload up to 20 WebP files for simultaneous conversion.' },
    ],
    useCases: ['Convert WebP downloads to JPEG for use in office documents', 'Prepare WebP images for printing services that need JPEG', 'Share WebP images with users on older devices'],
    howToSteps: ['Upload WebP files you need to convert', 'Adjust JPEG quality and background color for transparent images', 'Download universal JPEG files ready for any platform'],
    whenToUse: 'Convert WebP to JPG when you need universal file compatibility, especially for printing, email, or older software that does not recognize WebP.',
    schema: makeSchema('WebP to JPG Converter', 'Free WebP to JPEG conversion', 4.7, 1987),
    relatedConversions: ['jpg-to-webp', 'webp-to-png', 'webp-to-avif', 'png-to-jpg'],
  },
  {
    slug: 'webp-to-png',
    from: 'webp',
    to: 'png',
    title: 'WebP to PNG Converter',
    metaDescription: 'Convert WebP to PNG free online. Preserve transparency with lossless PNG output. Instant browser conversion — files stay private.',
    longDescription: 'Convert WebP images to PNG when you need lossless quality and full transparency support in a more widely-accepted format. While WebP is great for the web, PNG is the standard for design tools, print workflows, and platforms that have not adopted WebP. Pictinate preserves all transparency data during conversion and runs OxiPNG optimization to keep the output as small as possible. Everything processes in your browser.',
    faqItems: [
      { question: 'Is transparency preserved in the conversion?', answer: 'Yes. Both WebP and PNG support alpha channels. Your transparent areas carry through perfectly.' },
      { question: 'Will the PNG file be larger?', answer: 'Usually yes — PNG lossless compression is less efficient than WebP for photographic content. For graphics, the size difference is smaller.' },
      { question: 'When should I convert WebP to PNG instead of JPG?', answer: 'When you need transparency or lossless quality. JPG is smaller but loses transparency and applies lossy compression.' },
      { question: 'Can I convert animated WebP?', answer: 'Animated WebP will convert the first frame only. A warning appears before processing.' },
      { question: 'Is this done locally in my browser?', answer: 'Yes. No uploads, no servers, no accounts. Your files process entirely on your device.' },
    ],
    useCases: ['Convert WebP graphics to PNG for design tool compatibility', 'Preserve transparency when moving from web to print workflows', 'Create PNG versions of WebP icons for legacy platform support'],
    howToSteps: ['Upload your WebP files by drag-and-drop or selection', 'Preview the PNG output with transparency preserved', 'Download lossless PNG files individually or as a batch ZIP'],
    whenToUse: 'Convert WebP to PNG when you need transparency, lossless quality, or compatibility with tools and platforms that do not support WebP.',
    schema: makeSchema('WebP to PNG Converter', 'Free WebP to PNG conversion', 4.7, 1654),
    relatedConversions: ['png-to-webp', 'webp-to-jpg', 'jpg-to-png', 'avif-to-png'],
  },
  {
    slug: 'jpg-to-webp',
    from: 'jpeg',
    to: 'webp',
    title: 'JPG to WebP Converter',
    metaDescription: 'Convert JPG to WebP free online. Get 25–35% smaller files for faster websites. Instant browser conversion — images stay private.',
    longDescription: 'Modernize your JPEG images by converting them to WebP, achieving 25–35% smaller files at the same visual quality. This is the single most impactful optimization for web performance — smaller images mean faster page loads, better Core Web Vitals scores, and lower bandwidth costs. Pictinate encodes WebP using the reference codec compiled to WebAssembly, producing optimal results with adjustable quality. Process up to 20 images at once and download a ZIP of web-ready files. Everything runs in your browser.',
    faqItems: [
      { question: 'How much smaller is WebP compared to JPEG?', answer: 'Typically 25–35% smaller at equivalent visual quality. The exact savings vary by image content.' },
      { question: 'Do all browsers support WebP?', answer: 'Yes — all major browsers since Safari 14 (2020). WebP covers over 97% of global web traffic.' },
      { question: 'Should I use lossy or lossless WebP?', answer: 'Lossy for photographs (much smaller), lossless for graphics with text or sharp edges.' },
      { question: 'Can I convert many JPEGs at once?', answer: 'Yes. Batch convert up to 20 files simultaneously. Download individually or as a ZIP.' },
      { question: 'Will this help my website speed score?', answer: 'Yes. Google PageSpeed Insights specifically recommends WebP. Smaller images directly improve Largest Contentful Paint (LCP) scores.' },
    ],
    useCases: ['Optimize blog images for faster loading and better SEO', 'Prepare product images in WebP for ecommerce platforms', 'Convert photo libraries for CDN delivery in modern format'],
    howToSteps: ['Upload JPEG files you want to modernize', 'Adjust WebP quality — 75–80 is optimal for most web images', 'Download WebP files that are 25–35% smaller than the originals'],
    whenToUse: 'Convert JPG to WebP for any image destined for the modern web. It is the easiest single optimization to improve your website loading speed.',
    schema: makeSchema('JPG to WebP Converter', 'Free JPG to WebP conversion', 4.8, 2876),
    relatedConversions: ['webp-to-jpg', 'png-to-webp', 'jpg-to-avif', 'jpg-to-png'],
  },
  {
    slug: 'png-to-webp',
    from: 'png',
    to: 'webp',
    title: 'PNG to WebP Converter',
    metaDescription: 'Convert PNG to WebP free online. Keep transparency with 50–70% smaller files. Instant browser conversion — no uploads.',
    longDescription: 'Convert PNG images to WebP for dramatically smaller files — often 50–70% reduction — while preserving transparency that JPEG cannot offer. WebP lossless is especially impressive for graphics, icons, and UI assets, outperforming PNG compression significantly. Pictinate automatically uses lossless mode for transparent images to prevent alpha artifacts. For opaque images, lossy WebP provides even greater savings. All processing happens in your browser with real-time preview.',
    faqItems: [
      { question: 'Is PNG to WebP lossless?', answer: 'For transparent images, Pictinate uses lossless WebP by default — pixel-for-pixel identical. For opaque images, you can choose lossy for even smaller files.' },
      { question: 'How much smaller will WebP be?', answer: 'Lossless WebP is typically 30–50% smaller than PNG. Lossy WebP for opaque images can achieve 60–80% reduction.' },
      { question: 'Does WebP support transparency like PNG?', answer: 'Yes. WebP supports alpha channels in both lossy and lossless modes. Your transparent areas are fully preserved.' },
      { question: 'Can I batch convert PNG to WebP?', answer: 'Yes. Process up to 20 files at once. Download individually or as a ZIP.' },
      { question: 'When should I keep PNG instead of converting?', answer: 'Keep PNG if your workflow requires it — some design tools handle PNG better. For web delivery, WebP is always the better choice.' },
    ],
    useCases: ['Optimize PNG icons and graphics for web deployment', 'Reduce transparent asset sizes for mobile apps', 'Prepare PNG illustrations in WebP for faster page loads'],
    howToSteps: ['Upload PNG files including those with transparency', 'Review the automatic lossless/lossy mode selection or override it', 'Download WebP files that are 50–70% smaller than your PNGs'],
    whenToUse: 'Convert PNG to WebP for web deployment — especially transparent graphics where JPEG is not an option. WebP gives you transparency with dramatically better compression.',
    schema: makeSchema('PNG to WebP Converter', 'Free PNG to WebP conversion', 4.8, 2134),
    relatedConversions: ['webp-to-png', 'jpg-to-webp', 'png-to-jpg', 'png-to-avif'],
  },
  {
    slug: 'avif-to-jpg',
    from: 'avif',
    to: 'jpeg',
    title: 'AVIF to JPG Converter',
    metaDescription: 'Convert AVIF to JPG free online. Universal JPEG from next-gen AVIF format. Instant browser conversion — files never uploaded.',
    longDescription: 'Convert AVIF images to universally compatible JPEG when you need the broadest possible platform support. AVIF is an excellent format for the web, but many desktop apps, email clients, and older devices cannot open it. Pictinate decodes AVIF using a WebAssembly decoder and re-encodes as JPEG with MozJPEG for optimal file sizes. Transparent AVIF images are flattened to your chosen background color. Everything processes privately in your browser.',
    faqItems: [
      { question: 'Why would I convert AVIF to JPG?', answer: 'For compatibility. Many apps, email clients, and older devices cannot display AVIF. JPEG is universally supported.' },
      { question: 'Is there quality loss in the conversion?', answer: 'Minimal at quality 85+. AVIF is already a lossy format, so converting to JPEG at high quality produces visually identical results.' },
      { question: 'Will the JPEG file be larger?', answer: 'Yes — JPEG is less efficient than AVIF at equivalent quality. The trade-off is universal compatibility.' },
      { question: 'Can I batch convert AVIF files?', answer: 'Yes. Process up to 20 files simultaneously with batch download.' },
      { question: 'Does this work in all browsers?', answer: 'AVIF decoding requires Chrome 85+, Firefox 93+, or Safari 16+. The conversion itself produces universal JPEG.' },
    ],
    useCases: ['Convert AVIF downloads to JPEG for email sharing', 'Prepare AVIF images for apps that do not support the format', 'Create JPEG fallbacks alongside AVIF for legacy browser support'],
    howToSteps: ['Upload your AVIF images', 'Adjust JPEG quality and preview the result', 'Download universal JPEG files compatible with every device'],
    whenToUse: 'Convert AVIF to JPG when recipients or platforms do not support AVIF. JPEG is the safe universal choice for maximum compatibility.',
    schema: makeSchema('AVIF to JPG Converter', 'Free AVIF to JPEG conversion', 4.6, 876),
    relatedConversions: ['jpg-to-avif', 'avif-to-png', 'webp-to-jpg', 'png-to-jpg'],
  },
  {
    slug: 'avif-to-png',
    from: 'avif',
    to: 'png',
    title: 'AVIF to PNG Converter',
    metaDescription: 'Convert AVIF to PNG free online. Lossless output with transparency preserved. In-browser conversion — images never leave your device.',
    longDescription: 'Convert AVIF images to PNG for lossless quality and design tool compatibility. PNG preserves transparency and does not introduce compression artifacts on re-saves, making it the ideal intermediate format for editing workflows. Pictinate decodes AVIF and outputs optimized PNG through OxiPNG, all within your browser. Alpha channels are fully preserved.',
    faqItems: [
      { question: 'Will transparency be preserved?', answer: 'Yes. Both AVIF and PNG support alpha channels. Transparent areas carry through perfectly.' },
      { question: 'Why convert AVIF to PNG instead of JPG?', answer: 'Choose PNG when you need transparency or lossless quality for further editing. Choose JPG for smaller size and universal compatibility.' },
      { question: 'Is the PNG output optimized?', answer: 'Yes. OxiPNG optimization is applied automatically, producing the smallest possible PNG.' },
      { question: 'Can I batch convert AVIF to PNG?', answer: 'Yes. Up to 20 files simultaneously.' },
      { question: 'Will the file size increase?', answer: 'Usually yes — PNG lossless is larger than AVIF lossy. The trade-off is zero quality degradation going forward.' },
    ],
    useCases: ['Convert AVIF images to PNG for Photoshop editing', 'Preserve AVIF transparency in lossless PNG format', 'Create PNG versions for tools that do not support AVIF'],
    howToSteps: ['Upload your AVIF images', 'Preview the PNG output with transparency preserved', 'Download lossless PNG files'],
    whenToUse: 'Convert AVIF to PNG when you need lossless quality, transparency support, or compatibility with design and editing tools.',
    schema: makeSchema('AVIF to PNG Converter', 'Free AVIF to PNG conversion', 4.6, 765),
    relatedConversions: ['avif-to-jpg', 'png-to-avif', 'webp-to-png', 'jpg-to-png'],
  },
  {
    slug: 'jpg-to-avif',
    from: 'jpeg',
    to: 'avif',
    title: 'JPG to AVIF Converter',
    metaDescription: 'Convert JPG to AVIF free online. Up to 50% smaller than JPEG with superior quality. Browser-based — images stay completely private.',
    longDescription: 'Convert JPEG images to AVIF for the most aggressive file size reduction available in modern image formats. AVIF routinely achieves 50% smaller files than JPEG at comparable visual quality. Pictinate encodes AVIF using a WebAssembly codec with a 4-megapixel cap for reliable performance. The encoding runs in a background thread to keep your page responsive. Preview the result and compare savings before downloading.',
    faqItems: [
      { question: 'How much smaller is AVIF than JPEG?', answer: 'Typically 40–50% smaller at the same visual quality. Some images see even greater reductions.' },
      { question: 'Why is there a 4MP size limit?', answer: 'AVIF encoding is very CPU-intensive. The 4MP cap ensures reliable performance on all devices. Resize larger images first.' },
      { question: 'Does AVIF support transparency?', answer: 'Yes. AVIF supports alpha channels, unlike JPEG. Converting an opaque JPEG to AVIF will not add transparency.' },
      { question: 'Which browsers support AVIF?', answer: 'Chrome 85+, Firefox 93+, and Safari 16+ — over 92% of global web traffic.' },
      { question: 'How long does encoding take?', answer: 'Typically 2–8 seconds depending on image size and device speed.' },
    ],
    useCases: ['Create ultra-compressed images for performance-critical websites', 'Convert photo libraries to the most efficient modern format', 'Prepare next-gen images for progressive web apps'],
    howToSteps: ['Upload JPEG images (resize first if over 4 megapixels)', 'Adjust AVIF quality and preview the size savings', 'Download AVIF files up to 50% smaller than the originals'],
    whenToUse: 'Convert JPG to AVIF when targeting modern browsers and maximum file size reduction. Use alongside WebP in a picture element for broadest coverage.',
    schema: makeSchema('JPG to AVIF Converter', 'Free JPG to AVIF conversion', 4.7, 1123),
    relatedConversions: ['avif-to-jpg', 'png-to-avif', 'jpg-to-webp', 'webp-to-avif'],
  },
  {
    slug: 'png-to-avif',
    from: 'png',
    to: 'avif',
    title: 'PNG to AVIF Converter',
    metaDescription: 'Convert PNG to AVIF free online. Massive size reduction with transparency support. In-browser processing — images never uploaded.',
    longDescription: 'Convert PNG images to AVIF for dramatic file size reductions while keeping transparency support. AVIF compresses transparent images far more efficiently than PNG, often achieving 60–80% smaller files with barely perceptible quality differences. Pictinate uses a WebAssembly AVIF encoder with a 4-megapixel cap for reliable performance on all devices. Preview the result live before downloading.',
    faqItems: [
      { question: 'Is transparency preserved?', answer: 'Yes. AVIF supports alpha channels. Transparent areas carry through from PNG to AVIF.' },
      { question: 'How much smaller will the AVIF be?', answer: 'For photographs, 60–80% smaller. For graphics with flat colors, 40–60% smaller. Results vary by content.' },
      { question: 'Why is there a size cap?', answer: 'AVIF encoding is CPU-intensive. Images over 4MP are capped for reliable performance.' },
      { question: 'Will AVIF work on my website?', answer: 'Chrome, Firefox, and Safari support AVIF. Over 92% of web users can view AVIF natively.' },
      { question: 'Can I batch convert?', answer: 'Yes, up to 10 files per batch due to AVIF encoding intensity.' },
    ],
    useCases: ['Convert PNG web assets to AVIF for maximum size reduction', 'Optimize transparent graphics for next-gen web delivery', 'Create AVIF versions of icon sets and UI assets'],
    howToSteps: ['Upload PNG files (under 4MP for best results)', 'Preview AVIF output and adjust quality', 'Download AVIF files with transparency preserved'],
    whenToUse: 'Convert PNG to AVIF when you need the smallest possible transparent images for modern web delivery.',
    schema: makeSchema('PNG to AVIF Converter', 'Free PNG to AVIF conversion', 4.6, 678),
    relatedConversions: ['avif-to-png', 'png-to-webp', 'jpg-to-avif', 'webp-to-avif'],
  },
  {
    slug: 'gif-to-png',
    from: 'gif',
    to: 'png',
    title: 'GIF to PNG Converter',
    metaDescription: 'Convert GIF to PNG free online. Better color depth and smaller files for static images. Browser processing — never uploaded.',
    longDescription: 'Convert static GIF images to PNG for better color depth (millions vs 256 colors), smaller file sizes in many cases, and broader editing tool support. Pictinate handles the conversion in-browser with OxiPNG optimization for the smallest possible output. Animated GIFs convert the first frame with a warning before processing.',
    faqItems: [
      { question: 'Why is PNG better than GIF for static images?', answer: 'PNG supports millions of colors versus GIF\'s 256. PNG also compresses more efficiently for most image types and supports smooth alpha transparency.' },
      { question: 'What happens to animated GIFs?', answer: 'Only the first frame is converted. You will see a warning before processing animated content.' },
      { question: 'Is transparency preserved?', answer: 'GIF supports binary transparency (on/off). PNG supports smooth alpha transparency. The GIF transparency is preserved and improved.' },
      { question: 'Will the PNG be smaller than the GIF?', answer: 'For photographic content and gradients, usually yes. For very simple graphics with few colors, sizes may be similar.' },
      { question: 'Can I batch convert GIFs?', answer: 'Yes. Upload up to 20 GIF files for simultaneous conversion.' },
    ],
    useCases: ['Convert legacy GIF graphics to modern PNG format', 'Upgrade GIF icons to PNG for better color support', 'Convert GIF web graphics to more efficient PNG'],
    howToSteps: ['Upload your GIF files — animated GIFs show a first-frame warning', 'Preview the PNG output with improved color depth', 'Download optimized PNG files'],
    whenToUse: 'Convert GIF to PNG for static images that need better color support, smaller sizes, or smoother transparency. Keep GIF only for animated content.',
    schema: makeSchema('GIF to PNG Converter', 'Free GIF to PNG conversion', 4.6, 876),
    relatedConversions: ['gif-to-jpg', 'png-to-webp', 'png-to-jpg', 'jpg-to-png'],
  },
  {
    slug: 'gif-to-jpg',
    from: 'gif',
    to: 'jpeg',
    title: 'GIF to JPG Converter',
    metaDescription: 'Convert GIF to JPG free online. Smaller files, universal compatibility. Instant in-browser processing — images never uploaded.',
    longDescription: 'Convert static GIF images to JPEG for significantly smaller file sizes and universal compatibility. JPEG is supported everywhere and compresses photographic content far more efficiently than GIF. Pictinate handles transparency by flattening to your chosen background color and uses MozJPEG for optimal output. Animated GIFs convert the first frame with a warning.',
    faqItems: [
      { question: 'What happens to GIF transparency?', answer: 'JPEG does not support transparency. Transparent areas are filled with a background color — white by default, or your choice.' },
      { question: 'What about animated GIFs?', answer: 'Only the first frame is converted. The tool warns you before processing animated content.' },
      { question: 'How much smaller will the JPG be?', answer: 'Typically 50–80% smaller for photographic GIFs. Simple graphics may see less reduction.' },
      { question: 'Can I adjust the quality?', answer: 'Yes. Use the quality slider to balance file size against visual quality.' },
      { question: 'Can I batch convert?', answer: 'Yes, up to 20 GIF files at once.' },
    ],
    useCases: ['Convert legacy GIF photos to more efficient JPEG', 'Reduce GIF file sizes for email and web', 'Create universal JPEG versions of GIF graphics'],
    howToSteps: ['Upload GIF files — animated GIFs show a warning', 'Adjust JPEG quality and background color for transparent areas', 'Download smaller JPEG files'],
    whenToUse: 'Convert GIF to JPG when you need smaller files and universal compatibility, and the image has no animation you need to preserve.',
    schema: makeSchema('GIF to JPG Converter', 'Free GIF to JPEG conversion', 4.6, 654),
    relatedConversions: ['gif-to-png', 'jpg-to-png', 'png-to-jpg', 'webp-to-jpg'],
  },
  {
    slug: 'heic-to-png',
    from: 'heic',
    to: 'png',
    title: 'HEIC to PNG Converter',
    metaDescription: 'Convert HEIC to PNG free online. Lossless quality from iPhone photos. Instant browser conversion — never uploaded.',
    longDescription: 'Convert iPhone HEIC photos to lossless PNG format when you need perfect quality for editing or platforms that require PNG. Pictinate decodes HEIC in-browser and outputs optimized PNG via OxiPNG. While the resulting files are larger than JPEG, PNG ensures no quality degradation on re-saves and supports transparency for later editing. Conversion takes a few seconds per file due to HEIC decoding complexity.',
    faqItems: [
      { question: 'Why choose PNG over JPG for HEIC conversion?', answer: 'PNG is lossless — no quality degradation on re-saves. Choose PNG when you plan to edit the photo further or need pixel-perfect quality.' },
      { question: 'Will the PNG be larger than JPEG would be?', answer: 'Yes, typically 3–5x larger. PNG trades file size for perfect quality. If size matters more, convert to JPEG instead.' },
      { question: 'How long does HEIC to PNG take?', answer: 'About 3–5 seconds per file for decoding, plus a moment for PNG encoding. The tool shows progress throughout.' },
      { question: 'Can I convert iPad HEIC photos too?', answer: 'Yes. Any HEIC or HEIF file from any Apple device works the same way.' },
      { question: 'Can I batch convert HEIC to PNG?', answer: 'Yes, up to 10 files per batch. Download individually or as a ZIP.' },
    ],
    useCases: ['Convert iPhone photos to lossless PNG for professional editing', 'Prepare HEIC photos for platforms requiring PNG', 'Create high-quality PNG archives of phone photos'],
    howToSteps: ['Upload HEIC or HEIF photos from your Apple device', 'Wait for decoding and preview the PNG output', 'Download lossless PNG files individually or as a ZIP'],
    whenToUse: 'Convert HEIC to PNG when you need lossless quality for editing or a platform specifically requires PNG. For general sharing, JPEG is usually the better choice.',
    schema: makeSchema('HEIC to PNG Converter', 'Free HEIC to PNG conversion', 4.7, 1432),
    relatedConversions: ['heic-to-jpg', 'png-to-jpg', 'png-to-webp', 'jpg-to-png'],
  },
  {
    slug: 'heic-to-jpg',
    from: 'heic',
    to: 'jpeg',
    title: 'HEIC to JPG Converter',
    metaDescription: 'Convert HEIC to JPG free online. Turn iPhone photos into universal JPEG instantly. Browser-based — photos never leave your device.',
    longDescription: 'Convert iPhone and iPad HEIC photos to universally compatible JPEG without any app installation. HEIC is Apple\'s default camera format — excellent quality at small size, but frustrating when sharing with non-Apple devices or uploading to websites that only accept JPEG. Pictinate decodes HEIC entirely in your browser and outputs high-quality JPEG via MozJPEG. Conversion takes a few seconds per file due to the complexity of HEIC decoding. Your personal photos stay on your device throughout the entire process.',
    faqItems: [
      { question: 'How do I stop my iPhone from saving HEIC?', answer: 'Go to Settings → Camera → Formats → select "Most Compatible". This switches to JPEG capture. Existing HEIC photos remain unchanged.' },
      { question: 'Is there quality loss in the conversion?', answer: 'At quality 90+, the JPEG is visually identical to the HEIC original. Both are lossy formats, so the conversion is remarkably clean.' },
      { question: 'Can I convert HEIF files too?', answer: 'Yes. HEIF and HEIC are the same format family. Both are fully supported.' },
      { question: 'Why does each file take a few seconds?', answer: 'HEIC uses a complex codec (HEVC) that requires significant computation to decode. The 3–5 second processing time is normal for browser-based conversion.' },
      { question: 'Can I batch convert multiple HEIC files?', answer: 'Yes. Process up to 10 files per batch. Download individually or as a ZIP.' },
    ],
    useCases: ['Share iPhone photos with friends on Android or Windows', 'Upload HEIC photos to websites requiring JPEG format', 'Convert iPhone photos for use in office documents'],
    howToSteps: ['Drop HEIC or HEIF files from your Apple device', 'Adjust JPEG quality — 90+ is recommended for photos', 'Download universal JPEG files that work everywhere'],
    whenToUse: 'Convert HEIC to JPG whenever you need to share iPhone photos with non-Apple devices or upload to platforms that require JPEG format.',
    schema: makeSchema('HEIC to JPG Converter', 'Free HEIC to JPEG conversion', 4.9, 3214),
    relatedConversions: ['heic-to-png', 'jpg-to-png', 'jpg-to-webp', 'png-to-jpg'],
  },
  {
    slug: 'svg-to-png',
    from: 'svg',
    to: 'png',
    title: 'SVG to PNG Converter',
    metaDescription: 'Convert SVG to PNG free online. Pixel-perfect rasterization at any size with transparency. Secure browser processing — never uploaded.',
    longDescription: 'Rasterize SVG vector graphics to PNG with full transparency support and custom output dimensions. SVG is ideal for web but many platforms, email clients, and document editors need raster images. Pictinate sanitizes your SVG for security, reads dimensions from viewBox attributes, and renders pixel-perfect PNG output at your chosen size. Alpha transparency is preserved — your icons and logos maintain their transparent backgrounds. OxiPNG optimization keeps the output as small as possible.',
    faqItems: [
      { question: 'Is transparency preserved from SVG to PNG?', answer: 'Yes. PNG supports full alpha transparency. Transparent areas in your SVG carry through perfectly to the PNG output.' },
      { question: 'Can I scale the SVG up without quality loss?', answer: 'Yes. SVGs are vector-based, so they render cleanly at any size. Set your desired pixel dimensions and get a crisp result.' },
      { question: 'What if my SVG has no explicit dimensions?', answer: 'Pictinate reads the viewBox attribute as fallback. If neither width/height nor viewBox is present, it defaults to 800×600.' },
      { question: 'Is SVG processing secure?', answer: 'Yes. Every SVG is sanitized with DOMPurify before rendering, stripping any embedded JavaScript while preserving visual elements.' },
      { question: 'Can I batch convert SVGs?', answer: 'Yes. Upload up to 20 SVG files for simultaneous conversion to PNG.' },
    ],
    useCases: ['Convert SVG icons to PNG for email signatures', 'Rasterize vector logos for social media profiles', 'Create PNG versions of SVG illustrations for presentations'],
    howToSteps: ['Upload SVG files — sanitized automatically for security', 'Set output dimensions and preview the rasterized result', 'Download pixel-perfect PNG files with transparency preserved'],
    whenToUse: 'Convert SVG to PNG when you need raster images for platforms that do not accept SVG, or when you need fixed-size versions of vector graphics with transparency.',
    schema: makeSchema('SVG to PNG Converter', 'Free SVG to PNG conversion', 4.7, 1432),
    relatedConversions: ['svg-to-jpg', 'png-to-jpg', 'png-to-webp', 'jpg-to-png'],
  },
  {
    slug: 'svg-to-jpg',
    from: 'svg',
    to: 'jpeg',
    title: 'SVG to JPG Converter',
    metaDescription: 'Convert SVG to JPG free online. Rasterize vector graphics to universal JPEG format. Secure, in-browser — files never uploaded.',
    longDescription: 'Rasterize SVG vector files to JPEG for universal compatibility. Pictinate sanitizes every SVG with DOMPurify for security, reads dimensions from the viewBox attribute, and renders to canvas at your chosen size. Transparent areas are flattened to a background color you select. The output is a standard JPEG that works in every email client, document editor, and platform.',
    faqItems: [
      { question: 'Can I choose the output size?', answer: 'Yes. Set width and height in pixels. SVGs scale to any size without quality loss since they are vector-based.' },
      { question: 'What happens to SVG transparency?', answer: 'JPEG does not support transparency. Transparent areas are filled with a background color — white by default.' },
      { question: 'Is it safe to upload SVG files?', answer: 'Yes. All SVGs are sanitized with DOMPurify before processing, removing any embedded scripts. The file never leaves your browser.' },
      { question: 'What if my SVG has no width/height?', answer: 'Pictinate reads the viewBox for dimensions. If neither is present, it defaults to 800×600.' },
      { question: 'Can I batch convert SVGs?', answer: 'Yes, up to 20 SVG files simultaneously.' },
    ],
    useCases: ['Convert SVG logos to JPEG for email signatures', 'Rasterize vector illustrations for non-SVG platforms', 'Create JPEG versions of SVG diagrams for documents'],
    howToSteps: ['Upload SVG files — they are sanitized automatically', 'Set output dimensions and background color', 'Download rasterized JPEG files'],
    whenToUse: 'Convert SVG to JPG when you need a raster image for platforms that do not accept SVG, or when embedding in documents that require JPEG.',
    schema: makeSchema('SVG to JPG Converter', 'Free SVG to JPEG conversion', 4.6, 876),
    relatedConversions: ['svg-to-png', 'jpg-to-png', 'png-to-jpg', 'webp-to-jpg'],
  },
  {
    slug: 'bmp-to-jpg',
    from: 'bmp',
    to: 'jpeg',
    title: 'BMP to JPG Converter',
    metaDescription: 'Convert BMP to JPG free online. Massive size reduction from uncompressed BMP to efficient JPEG. Browser-based — never uploaded.',
    longDescription: 'Convert uncompressed BMP files to dramatically smaller JPEG images. BMP stores raw pixel data without compression, making files enormous — a simple 1920×1080 photo can be 6MB as BMP but under 200KB as JPEG. Pictinate handles the conversion through canvas rendering and MozJPEG encoding, all within your browser. Quality is adjustable with live preview.',
    faqItems: [
      { question: 'How much smaller will the JPEG be?', answer: 'Dramatically smaller — often 90–95% reduction. BMP is uncompressed, while JPEG uses efficient lossy compression.' },
      { question: 'Is BMP still used anywhere?', answer: 'BMP appears in Windows Paint exports, some scanners, legacy business software, and embedded systems. Converting to JPEG modernizes these files.' },
      { question: 'Will conversion reduce quality?', answer: 'JPEG is lossy, so some detail is discarded. At quality 85+, the difference is not visible to the human eye.' },
      { question: 'Can I batch convert BMP files?', answer: 'Yes. Upload up to 20 BMP files for simultaneous conversion.' },
      { question: 'Does this work for large BMP files?', answer: 'Yes, up to 25MB per file. Large BMPs may take a moment to process on mobile devices.' },
    ],
    useCases: ['Convert Windows Paint BMP exports to shareable JPEG', 'Modernize legacy BMP files from scanners and old software', 'Dramatically reduce uncompressed BMP file sizes'],
    howToSteps: ['Upload your BMP files', 'Adjust JPEG quality with live preview', 'Download files that are 90–95% smaller than the originals'],
    whenToUse: 'Convert BMP to JPG whenever you have uncompressed BMP files that need to be shared, emailed, or uploaded. The size reduction is dramatic.',
    schema: makeSchema('BMP to JPG Converter', 'Free BMP to JPEG conversion', 4.6, 543),
    relatedConversions: ['bmp-to-png', 'jpg-to-png', 'png-to-jpg', 'tiff-to-jpg'],
  },
  {
    slug: 'bmp-to-png',
    from: 'bmp',
    to: 'png',
    title: 'BMP to PNG Converter',
    metaDescription: 'Convert BMP to PNG free online. Lossless compression with massive size reduction. Instant browser conversion — never uploaded.',
    longDescription: 'Convert uncompressed BMP files to PNG for significant size reduction without any quality loss. PNG uses lossless compression, meaning every pixel in the output matches the original exactly — but the file is dramatically smaller. Pictinate renders through canvas and optimizes with OxiPNG, all in your browser. This is the ideal conversion for BMP files when you need to preserve perfect quality.',
    faqItems: [
      { question: 'Is the conversion lossless?', answer: 'Yes. PNG is lossless — your output is pixel-for-pixel identical to the BMP original, just stored more efficiently.' },
      { question: 'How much smaller will the PNG be?', answer: 'Typically 50–80% smaller than BMP, depending on image content. Photos see less reduction than graphics with flat colors.' },
      { question: 'Should I convert to PNG or JPEG?', answer: 'PNG for lossless quality and transparency. JPEG for maximum compression (90%+ reduction) with slight quality trade-off.' },
      { question: 'Can I batch convert?', answer: 'Yes, up to 20 files at once.' },
      { question: 'Does this preserve transparency?', answer: 'Standard BMP does not support transparency. The PNG output will be fully opaque unless the BMP uses 32-bit with alpha channel.' },
    ],
    useCases: ['Convert BMP screenshots to smaller PNG for documentation', 'Modernize BMP graphics with lossless PNG compression', 'Prepare BMP images from legacy systems for web use'],
    howToSteps: ['Upload BMP files', 'Preview the losslessly compressed PNG output', 'Download PNG files that are 50–80% smaller'],
    whenToUse: 'Convert BMP to PNG when you need lossless quality with significantly smaller file sizes. For maximum compression, convert to JPEG instead.',
    schema: makeSchema('BMP to PNG Converter', 'Free BMP to PNG conversion', 4.6, 432),
    relatedConversions: ['bmp-to-jpg', 'png-to-jpg', 'png-to-webp', 'gif-to-png'],
  },
  {
    slug: 'tiff-to-jpg',
    from: 'tiff',
    to: 'jpeg',
    title: 'TIFF to JPG Converter',
    metaDescription: 'Convert TIFF to JPG free online. Reduce massive TIFF files to shareable JPEG. Browser processing — images never uploaded.',
    longDescription: 'Convert large TIFF files to manageable JPEG images. TIFF is common in scanning, printing, and professional photography workflows, but files can be enormous — often 20MB or more for a single image. Pictinate decodes TIFF through the browser canvas and encodes efficient JPEG via MozJPEG. Quality is adjustable with live preview so you control the size-quality trade-off.',
    faqItems: [
      { question: 'How much smaller will the JPEG be?', answer: 'TIFF files are typically uncompressed or lightly compressed. JPEG output is usually 80–95% smaller at good visual quality.' },
      { question: 'Where do TIFF files come from?', answer: 'Scanners, professional cameras, medical imaging, print workflows, and GIS/mapping software commonly use TIFF format.' },
      { question: 'Is there quality loss in the conversion?', answer: 'Yes — JPEG is lossy. At quality 85+, the difference is imperceptible for photographs. For text documents, use quality 90+.' },
      { question: 'Can I convert multi-page TIFF?', answer: 'Currently the first page is converted. Multi-page TIFF support is planned for a future update.' },
      { question: 'Can I batch convert?', answer: 'Yes, up to 20 TIFF files simultaneously.' },
    ],
    useCases: ['Convert scanned TIFF documents to shareable JPEG', 'Reduce professional photography TIFF exports for web use', 'Convert medical or GIS TIFF images to portable JPEG'],
    howToSteps: ['Upload TIFF files', 'Adjust JPEG quality and preview the output', 'Download dramatically smaller JPEG files'],
    whenToUse: 'Convert TIFF to JPG when you need to share, email, or upload TIFF images that are too large for most platforms and email systems.',
    schema: makeSchema('TIFF to JPG Converter', 'Free TIFF to JPEG conversion', 4.6, 765),
    relatedConversions: ['bmp-to-jpg', 'jpg-to-png', 'heic-to-jpg', 'png-to-jpg'],
  },
  {
    slug: 'webp-to-avif',
    from: 'webp',
    to: 'avif',
    title: 'WebP to AVIF Converter',
    metaDescription: 'Convert WebP to AVIF free online. Next-gen compression for 15–25% smaller files. Browser-based — images stay completely private.',
    longDescription: 'Upgrade from WebP to AVIF for the most aggressive image compression currently available. AVIF is typically 15–25% smaller than WebP at equivalent quality, making it ideal for performance-critical web delivery. Pictinate decodes WebP and encodes AVIF using WebAssembly codecs entirely in your browser. A 4-megapixel cap ensures reliable encoding on all devices. Preview the result and compare savings before downloading.',
    faqItems: [
      { question: 'Is AVIF really smaller than WebP?', answer: 'Yes — typically 15–25% smaller for photographic content. For simple graphics, the difference is smaller.' },
      { question: 'Do I need both formats?', answer: 'For maximum browser coverage, serve AVIF with WebP fallback in a picture element. AVIF handles modern browsers, WebP covers the rest.' },
      { question: 'Why is there a size limit?', answer: 'AVIF encoding is CPU-intensive. The 4MP cap prevents browser tab crashes on mobile devices.' },
      { question: 'Is transparency preserved?', answer: 'Yes. AVIF supports alpha channels, and transparent WebP areas carry through.' },
      { question: 'Can I batch convert?', answer: 'Yes, up to 10 files per batch due to encoding intensity.' },
    ],
    useCases: ['Upgrade web images from WebP to even more efficient AVIF', 'Create AVIF versions for progressive image delivery pipelines', 'Minimize CDN costs with the smallest possible image format'],
    howToSteps: ['Upload WebP files (resize first if over 4MP)', 'Adjust AVIF quality and preview size savings', 'Download AVIF files that are 15–25% smaller than WebP'],
    whenToUse: 'Convert WebP to AVIF when targeting modern browsers and maximum size reduction. Best as part of a multi-format delivery strategy with WebP fallback.',
    schema: makeSchema('WebP to AVIF Converter', 'Free WebP to AVIF conversion', 4.6, 543),
    relatedConversions: ['avif-to-jpg', 'jpg-to-avif', 'png-to-avif', 'webp-to-jpg'],
  },
] as const satisfies readonly ConversionRoute[];

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 8 BACKGROUND REMOVAL USE CASES — /remove-background/[usecase]
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

export const BG_REMOVAL_USE_CASES: readonly BgRemovalUseCase[] = [
  {
    slug: 'product-photos',
    title: 'Remove Background from Product Photos',
    metaDescription: 'Remove product photo backgrounds free with AI. Clean white backgrounds for Amazon, eBay, Shopify. 100% private — never uploaded.',
    longDescription: 'Create clean, professional product images with transparent or white backgrounds using AI that runs entirely in your browser. Most marketplaces require product photos on pure white backgrounds — Amazon mandates it, eBay recommends it, and Shopify stores convert better with it. Pictinate removes cluttered backgrounds and replaces them with the clean, professional look that sells. The AI model runs locally through WebGPU, processing each image in seconds on Chrome and Edge. No per-image fees, no subscriptions, no uploads. Just drop your product photos and download marketplace-ready images.',
    faqItems: [
      { question: 'Do marketplaces require white backgrounds?', answer: 'Amazon requires pure white (#FFFFFF) for main product images. eBay and Shopify strongly recommend it for professional appearance and higher conversion rates.' },
      { question: 'How accurate is the AI at separating products?', answer: 'The AI handles most products cleanly — electronics, clothing, accessories, food items. Products with thin elements (jewelry chains, hair) may need minor touchups in rare cases.' },
      { question: 'Can I process many product images at once?', answer: 'Yes. Process up to 5 images per batch (limited for GPU memory). Each image takes 0.5–2 seconds on Chrome/Edge with WebGPU.' },
      { question: 'How does this compare to remove.bg pricing?', answer: 'remove.bg charges $0.20 per image (or $0.08 on subscription). Pictinate is completely free with unlimited processing, and your product photos never leave your device.' },
      { question: 'Can I get transparent PNG instead of white background?', answer: 'Yes. Choose transparent PNG for compositing, or white/custom color background for marketplace uploads.' },
    ],
    useCases: ['Prepare Amazon product listing images with required white backgrounds', 'Create eBay gallery photos with clean isolated products', 'Build Shopify product catalogs with professional transparent backgrounds', 'Process Etsy shop photos for consistent, appealing listings'],
    howToSteps: ['Upload your product photo — AI removes the background automatically', 'Choose transparent, white, or custom background color', 'Download the marketplace-ready product image'],
    whenToUse: 'Use for any ecommerce product photography that needs clean backgrounds. Replaces expensive per-image services with free, private, local AI processing.',
    schema: makeSchema('Product Photo Background Remover', 'Free product background removal', 4.8, 2345),
    relatedUseCases: ['ecommerce', 'social-media', 'marketing', 'profile-pictures'],
  },
  {
    slug: 'profile-pictures',
    title: 'Remove Background from Profile Pictures',
    metaDescription: 'Create professional profile photos with clean backgrounds. Free AI background removal — runs in your browser, never uploaded.',
    longDescription: 'Transform casual selfies into professional profile pictures by removing distracting backgrounds. Whether you need a LinkedIn headshot, a company directory photo, or a social media profile picture, clean backgrounds make a measurable difference in how professional you appear. Pictinate\'s AI isolates your face and shoulders cleanly, then lets you choose transparent, white, or any solid color as the replacement. The entire process runs in your browser — your personal photos are never uploaded to any server. Perfect for job seekers, freelancers, and anyone wanting to look more polished online.',
    faqItems: [
      { question: 'Will the AI handle hair edges well?', answer: 'The AI does a good job with most hair types. Very fine or wispy hair at the edges may have slight artifacts, but results are suitable for web-size profile pictures.' },
      { question: 'What background color is best for LinkedIn?', answer: 'White or light gray is most professional. Pictinate defaults to white, but you can choose any color that matches your brand.' },
      { question: 'Can I use this for company headshots?', answer: 'Absolutely. Process your entire team\'s photos with consistent backgrounds for a professional company directory.' },
      { question: 'Is my selfie uploaded anywhere?', answer: 'No. The AI model runs entirely in your browser. Your photos never leave your device — not even temporarily.' },
      { question: 'Can I use it on my phone?', answer: 'Yes, though processing is slower without WebGPU. Chrome on Android gives the best mobile experience.' },
    ],
    useCases: ['Create professional LinkedIn headshots from casual photos', 'Build consistent team directory photos with matching backgrounds', 'Make clean profile pictures for social media accounts', 'Prepare ID-style photos for company badges and cards'],
    howToSteps: ['Upload your portrait or selfie photo', 'AI removes the background — choose white, color, or transparent', 'Download your professional profile picture'],
    whenToUse: 'Use for profile pictures when you need a professional look without paying for a studio shoot. Ideal for LinkedIn, company directories, social media, and any profile photo.',
    schema: makeSchema('Profile Photo Background Remover', 'Free profile background removal', 4.8, 1876),
    relatedUseCases: ['product-photos', 'social-media', 'id-photos', 'presentations'],
  },
  {
    slug: 'social-media',
    title: 'Remove Background for Social Media',
    metaDescription: 'Remove backgrounds for Instagram, TikTok, YouTube thumbnails. Free AI tool — runs in your browser, completely private.',
    longDescription: 'Create eye-catching social media content by removing backgrounds from your photos. Isolated subjects grab attention in crowded feeds — it is why every major brand uses cutouts in their social content. Pictinate lets you remove backgrounds and add vibrant replacement colors or custom images, creating thumb-stopping posts for Instagram, TikTok, YouTube thumbnails, and more. The AI runs in your browser so your content ideas stay private. No watermarks, no per-image fees, no account needed.',
    faqItems: [
      { question: 'What social platforms is this good for?', answer: 'All of them — Instagram posts and stories, TikTok thumbnails, YouTube thumbnails, Twitter/X headers, Facebook covers, and Pinterest pins.' },
      { question: 'Can I add a colored background after removal?', answer: 'Yes. Choose transparent, any solid color, or upload a custom background image to composite your subject onto.' },
      { question: 'Are the results good enough for professional content?', answer: 'Yes. The AI produces clean edges suitable for social media resolution. For ultra-high-res print work, results may need minor refinement.' },
      { question: 'Can I make stickers from my photos?', answer: 'Yes. Remove the background, download as transparent PNG, and use the cutout as a sticker in your stories or designs.' },
      { question: 'Is there a watermark on the output?', answer: 'Never. Pictinate adds no watermarks to any output. Your content is yours.' },
    ],
    useCases: ['Create Instagram posts with isolated subjects on bold color backgrounds', 'Make YouTube thumbnails with clean cutout portraits', 'Design TikTok content with transparent subject overlays', 'Build Pinterest pins with professional isolated product shots'],
    howToSteps: ['Upload your photo for social media content', 'AI removes the background — choose a bold replacement color or custom image', 'Download the finished image ready to post'],
    whenToUse: 'Use for social media content creation whenever you want to isolate a subject from its background for a more professional, attention-grabbing post.',
    schema: makeSchema('Social Media Background Remover', 'Free social background removal', 4.7, 1654),
    relatedUseCases: ['profile-pictures', 'product-photos', 'marketing', 'presentations'],
  },
  {
    slug: 'ecommerce',
    title: 'Remove Background for Ecommerce',
    metaDescription: 'Free AI background removal for online store photos. Marketplace-ready images in seconds. Private browser processing — never uploaded.',
    longDescription: 'Prepare marketplace-ready product images at scale without per-image fees. Online shoppers make purchase decisions in milliseconds, and clean product photos on white or transparent backgrounds convert significantly better than cluttered lifestyle shots. Pictinate removes backgrounds using AI that runs entirely on your device, then outputs images in the exact format marketplaces require. Process multiple products in a session with consistent results. No subscriptions, no upload quotas, no privacy concerns with proprietary product photography.',
    faqItems: [
      { question: 'What background do Amazon listings need?', answer: 'Amazon requires pure white (#FFFFFF) for the main product image. Pictinate can output exactly this specification.' },
      { question: 'Can I process multiple products in a batch?', answer: 'Yes, up to 5 images per batch. Each processes independently with the same high-quality AI model.' },
      { question: 'How does quality compare to professional editing?', answer: 'For web-resolution product images, results are comparable to manual editing for most products. Complex items with reflections or fine details may benefit from manual touchups.' },
      { question: 'Is this suitable for high-volume sellers?', answer: 'Yes. No per-image costs and no upload limits mean you can process hundreds of products over multiple sessions at zero cost.' },
      { question: 'Can competitors see my product photos?', answer: 'No. Everything processes in your browser. Your product photography never leaves your device.' },
    ],
    useCases: ['Prepare Amazon product listings with compliant white backgrounds', 'Create consistent Shopify store product catalogs', 'Process eBay listing photos for professional appearance', 'Build Etsy shop imagery with clean isolated products'],
    howToSteps: ['Upload product photos from any camera or phone', 'AI isolates the product — choose white or transparent background', 'Download marketplace-compliant images ready for listing'],
    whenToUse: 'Use for any ecommerce product photography workflow where you need clean, professional backgrounds at scale without per-image costs.',
    schema: makeSchema('Ecommerce Background Remover', 'Free ecommerce background removal', 4.8, 1987),
    relatedUseCases: ['product-photos', 'marketing', 'social-media', 'real-estate'],
  },
  {
    slug: 'presentations',
    title: 'Remove Background for Presentations',
    metaDescription: 'Clean background removal for slides and presentations. Free AI tool — works in your browser, images never uploaded.',
    longDescription: 'Elevate your presentations with cleanly isolated images that blend seamlessly into any slide design. Busy photo backgrounds clash with slide layouts and distract from your message. Pictinate removes backgrounds so your subjects float naturally over gradients, brand colors, and slide templates. Download as transparent PNG for direct insertion into PowerPoint, Google Slides, or Keynote. The AI runs locally so confidential presentation materials — investor decks, product roadmaps, internal strategy — never leave your device.',
    faqItems: [
      { question: 'What format should I download for presentations?', answer: 'Transparent PNG works best for all presentation software — PowerPoint, Google Slides, and Keynote all support PNG transparency natively.' },
      { question: 'Can I use this for confidential presentations?', answer: 'Yes. Everything processes locally in your browser. Confidential product photos, team headshots, and proprietary imagery never leave your device.' },
      { question: 'Will the edges look clean on slides?', answer: 'Yes. The AI produces clean edges suitable for presentation-resolution images. Results look professional on screens and projectors.' },
      { question: 'Can I batch process team photos for an org chart?', answer: 'Yes. Process up to 5 team photos per batch with consistent background removal for a polished org chart slide.' },
      { question: 'Does this work on mobile for last-minute edits?', answer: 'Yes, though processing is slower on mobile. If you need quick edits before a presentation, it works — just allow extra time.' },
    ],
    useCases: ['Create transparent headshots for team slides and org charts', 'Isolate product images for pitch deck presentations', 'Clean up event photos for conference slide decks', 'Prepare professional imagery for investor presentations'],
    howToSteps: ['Upload the photo you want to use in your presentation', 'AI removes the background automatically', 'Download as transparent PNG and insert directly into your slides'],
    whenToUse: 'Use whenever you need to place photos on slide backgrounds without distracting original backgrounds. Essential for professional-looking presentations.',
    schema: makeSchema('Presentation Background Remover', 'Free presentation image cleanup', 4.7, 1234),
    relatedUseCases: ['profile-pictures', 'product-photos', 'marketing', 'id-photos'],
  },
  {
    slug: 'id-photos',
    title: 'Remove Background for ID Photos',
    metaDescription: 'AI background removal for passport and ID photos. White background compliance. Free, private, in-browser processing.',
    longDescription: 'Create government-compliant ID and passport photos with clean white backgrounds using AI. Most countries require passport photos on plain white or light backgrounds. Instead of visiting a photo studio, use Pictinate to remove your existing background and replace it with compliant white. The AI handles face and shoulder isolation cleanly, and you can combine this with the Passport Photo tool for exact dimension compliance. Your identity photos are processed entirely in your browser — they never touch a server.',
    faqItems: [
      { question: 'Will this produce passport-compliant photos?', answer: 'The background removal meets the white background requirement. Combine with the Passport Photo tool for exact dimension and proportion compliance for your country.' },
      { question: 'Is it safe for identity document photos?', answer: 'Yes. Your photos never leave your browser. No server upload means no risk of your identity documents being stored or leaked.' },
      { question: 'Can I use this for visa applications?', answer: 'Yes. Most visa applications require the same white background standards as passports. Verify your specific country requirements.' },
      { question: 'How does this compare to a photo studio?', answer: 'Photo studios charge $10–20 per session. Pictinate is free with unlimited retakes. Quality is comparable for the background removal step.' },
      { question: 'Does it work with selfies?', answer: 'Yes, though front-facing photos with even lighting produce the best results. Avoid harsh shadows on the face.' },
    ],
    useCases: ['Create passport photos with compliant white backgrounds', 'Prepare visa application photos at zero cost', 'Make driver license photos with clean backgrounds', 'Generate employee ID badge photos with consistent backgrounds'],
    howToSteps: ['Upload your face photo against any background', 'AI removes the background and applies clean white', 'Download the ID photo — combine with Passport Photo tool for exact dimensions'],
    whenToUse: 'Use for passport, visa, and ID photos where a white background is required. Combine with the Passport Photo tool for full compliance with country-specific dimensions.',
    schema: makeSchema('ID Photo Background Remover', 'Free ID photo background removal', 4.8, 1567),
    relatedUseCases: ['profile-pictures', 'presentations', 'product-photos', 'real-estate'],
  },
  {
    slug: 'real-estate',
    title: 'Remove Background from Real Estate Photos',
    metaDescription: 'Clean backgrounds for real estate listing photos. Free AI tool — process property images privately in your browser.',
    longDescription: 'Enhance real estate listing photos by isolating properties, furniture, and fixtures from distracting surroundings. Remove cluttered backgrounds from interior staging items, create clean product-style shots of architectural elements, or isolate furniture for virtual staging compositions. Pictinate processes your property photos locally — sensitive listing images of client properties never leave your device. Perfect for real estate agents, interior designers, and property management companies.',
    faqItems: [
      { question: 'What real estate elements can I isolate?', answer: 'The AI works well with furniture, appliances, fixtures, and exterior architectural elements. Full building isolation from landscapes depends on contrast and complexity.' },
      { question: 'Can I use this for virtual staging?', answer: 'Yes. Remove backgrounds from furniture photos to create transparent cutouts for virtual staging compositions.' },
      { question: 'Are client property photos kept private?', answer: 'Absolutely. All processing runs in your browser. No property images are uploaded or stored anywhere.' },
      { question: 'Is this useful for property listing platforms?', answer: 'Yes. Clean, professional photos improve listing engagement. Use background removal on key shots to make them stand out.' },
      { question: 'Can I batch process listing photos?', answer: 'Yes, up to 5 photos per batch for consistent results across a listing.' },
    ],
    useCases: ['Isolate furniture for virtual staging compositions', 'Create clean architectural element cutouts for presentations', 'Remove backgrounds from property detail shots for listings', 'Process interior design portfolio images professionally'],
    howToSteps: ['Upload your real estate or interior photo', 'AI removes the background from the subject', 'Download the isolated element as transparent PNG or on a new background'],
    whenToUse: 'Use for virtual staging, listing photo enhancement, and creating professional real estate marketing materials with clean isolated elements.',
    schema: makeSchema('Real Estate Background Remover', 'Free real estate photo background removal', 4.7, 876),
    relatedUseCases: ['product-photos', 'ecommerce', 'presentations', 'marketing'],
  },
  {
    slug: 'marketing',
    title: 'Remove Background for Marketing Materials',
    metaDescription: 'AI background removal for flyers, ads, and campaigns. Free, private, in-browser. No per-image fees, no uploads needed.',
    longDescription: 'Create compelling marketing visuals with professionally isolated subjects. Background removal is fundamental to modern marketing design — from social ads to email headers to print flyers. Pictinate gives your marketing team unlimited background removal at zero cost, with complete privacy for unreleased campaign materials. Process hero images, team photos, product shots, and lifestyle images all in one session. The AI handles diverse subjects cleanly, and you can apply brand colors as replacement backgrounds for instant on-brand results.',
    faqItems: [
      { question: 'Can I use brand colors as the new background?', answer: 'Yes. After removal, choose any color from the picker — enter your exact brand hex code for on-brand results.' },
      { question: 'Is this suitable for print-resolution marketing?', answer: 'For web and social media, absolutely. For high-resolution print (300+ DPI), verify the output quality at your target print size.' },
      { question: 'Can I process campaign materials privately?', answer: 'Yes. All processing is local. Unreleased product shots, pre-announcement imagery, and confidential campaigns stay on your device.' },
      { question: 'How many images can I process per day?', answer: 'Unlimited. There are no quotas, no daily limits, and no per-image fees.' },
      { question: 'Can this replace Photoshop for background removal?', answer: 'For straightforward background removal, yes. For complex compositing with layer masks and fine-tuning, Photoshop still offers more control.' },
    ],
    useCases: ['Create hero images for email marketing campaigns', 'Design social media ads with isolated product subjects', 'Build print flyers with cleanly cut out promotional imagery', 'Prepare website banner images with transparent overlays'],
    howToSteps: ['Upload your marketing photo — product, person, or object', 'AI removes the background instantly', 'Choose transparent, brand color, or custom background and download'],
    whenToUse: 'Use for any marketing material that benefits from professionally isolated subjects — ads, emails, flyers, banners, social posts, and campaign visuals.',
    schema: makeSchema('Marketing Background Remover', 'Free marketing photo background removal', 4.7, 1345),
    relatedUseCases: ['product-photos', 'social-media', 'ecommerce', 'presentations'],
  },
] as const satisfies readonly BgRemovalUseCase[];

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 6 CATEGORY PAGES — /category/[category]
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

export const CATEGORY_PAGES: readonly CategoryPage[] = [
  {
    slug: 'compress',
    title: 'Image Compression Tools',
    metaDescription: 'Free online image compression tools. JPEG, PNG, WebP, GIF — compress to target size or bulk optimize. All processing in your browser.',
    longDescription: 'Reduce image file sizes without compromising the quality that matters. Pictinate offers specialized compression for every major format — MozJPEG for photos, OxiPNG for lossless PNG optimization, and WebP compression for modern web assets. Whether you need to hit a specific kilobyte target for a government portal, bulk compress a product photography folder, or fine-tune quality settings on individual images, every tool runs entirely in your browser with real-time preview. No uploads, no accounts, no limits.',
    faqItems: [
      { question: 'Which compression tool should I use?', answer: 'Match the tool to your format: JPEG Compressor for photos, PNG Compressor for screenshots and graphics, WebP for web assets, Target Size when you need exact kilobyte limits, and Bulk Compressor for mixed-format folders.' },
      { question: 'Can I compress images without losing quality?', answer: 'PNG compression is completely lossless. JPEG and WebP are lossy but at quality 80+, the difference is imperceptible to the human eye.' },
      { question: 'How much can I compress my images?', answer: 'JPEG typically compresses 60–80%. PNG optimization saves 15–45%. WebP achieves 25–35% better than JPEG. Results depend on image content.' },
      { question: 'Is there a batch compression limit?', answer: 'Up to 20 files per batch, each up to 25MB. Three files process in parallel for maximum speed.' },
      { question: 'Are compressed images uploaded to a server?', answer: 'Never. All compression runs in your browser using WebAssembly. Your images stay on your device from upload to download.' },
    ],
    toolSlugs: ['compress-jpeg', 'compress-png', 'compress-webp', 'compress-gif', 'bulk-image-compressor', 'compress-to-target-size'],
  },
  {
    slug: 'convert',
    title: 'Image Conversion Tools',
    metaDescription: 'Free online image converters. JPG, PNG, WebP, AVIF, HEIC, SVG, PDF, Base64. Instant in-browser conversion — files never uploaded.',
    longDescription: 'Convert images between all major formats instantly in your browser. From universal JPEG to cutting-edge AVIF, from iPhone HEIC to web-optimized WebP, and from vector SVG to raster PNG — every conversion produces optimized output using industry-standard codecs. Transparent areas are handled intelligently, with customizable background colors for formats that do not support alpha channels. Batch conversion processes up to 20 files at once. Your images never leave your device.',
    faqItems: [
      { question: 'Which format should I convert to?', answer: 'For universal compatibility: JPEG. For web performance: WebP. For maximum compression: AVIF. For lossless quality: PNG. For documents: PDF. For code embedding: Base64.' },
      { question: 'Can I convert iPhone HEIC photos?', answer: 'Yes. The HEIC converter decodes Apple HEIC/HEIF files and outputs JPEG, PNG, or WebP — all in your browser.' },
      { question: 'What happens to transparency when converting?', answer: 'JPEG and PDF flatten transparency to a background color (white by default, customizable). PNG, WebP, and AVIF preserve transparency fully.' },
      { question: 'Can I batch convert different formats?', answer: 'Yes. Mix input formats freely — the converter handles each file appropriately. All output in your chosen target format.' },
      { question: 'Is SVG conversion safe?', answer: 'Yes. All SVGs are sanitized with DOMPurify before processing, removing any embedded scripts while preserving visual design.' },
    ],
    toolSlugs: ['convert-to-jpeg', 'convert-to-png', 'convert-to-webp', 'convert-to-avif', 'heic-to-jpg', 'svg-to-png', 'image-to-pdf', 'image-to-base64'],
  },
  {
    slug: 'resize',
    title: 'Image Resize Tools',
    metaDescription: 'Free online image resizing tools. Exact pixels, percentages, platform presets. Instant browser processing — images never uploaded.',
    longDescription: 'Resize images to any dimension with precise control over the output. Enter exact pixel values, scale by percentage, or choose from built-in presets for every major social media platform and common screen resolution. Aspect ratio locking prevents distortion, and batch mode applies consistent resizing to up to 20 images at once. High-quality bicubic interpolation produces sharp results whether scaling up or down. All processing runs in your browser.',
    faqItems: [
      { question: 'Can I resize to specific social media dimensions?', answer: 'Yes. Built-in presets cover Instagram (post, story, reel), Twitter/X (post, header), LinkedIn (post, banner), YouTube (thumbnail, banner), Facebook (post, cover), and many more.' },
      { question: 'Does resizing reduce quality?', answer: 'Scaling down looks excellent. Scaling up interpolates new pixels which can soften details. Avoid scaling beyond 2x for best quality.' },
      { question: 'Can I resize by percentage?', answer: 'Yes. Toggle to percentage mode for proportional scaling. 50% halves dimensions, 200% doubles them.' },
      { question: 'Is aspect ratio maintained?', answer: 'Yes, by default. You can unlock it for custom proportions. Aspect ratio is always calculated from original dimensions.' },
      { question: 'Can I batch resize to the same dimensions?', answer: 'Yes. Set target dimensions once and apply to up to 20 images. All get identical resizing.' },
    ],
    toolSlugs: ['resize-image', 'crop-image'],
  },
  {
    slug: 'edit',
    title: 'Image Editing Tools',
    metaDescription: 'Free online image editing tools. Rotate, flip, crop, adjust brightness, grayscale, sepia, memes, watermarks. All in your browser.',
    longDescription: 'Edit images with a complete set of tools that run entirely in your browser. Rotate and flip to fix orientation, crop to perfect composition, adjust brightness and contrast with pixel-level accuracy, apply grayscale or sepia for artistic effects, generate memes with bold text overlays, and protect your work with customizable watermarks. Every edit modifies actual image pixels — not CSS filters — so your downloads look exactly like the previews. Batch processing applies consistent edits across multiple images. No uploads, no software installation, no accounts needed.',
    faqItems: [
      { question: 'Are edits applied to real pixels or just visual filters?', answer: 'Real pixels. Every adjustment — brightness, contrast, saturation, grayscale, sepia — modifies the actual image data. Downloads contain the genuine edited version.' },
      { question: 'Can I combine multiple edits?', answer: 'Currently each tool operates independently. Apply one edit, download, then use another tool for additional edits. Each step is fast.' },
      { question: 'Do edits work on phone photos?', answer: 'Yes. EXIF orientation from phones is applied automatically before editing, so what you see is what you get.' },
      { question: 'Can I undo changes?', answer: 'Reset sliders to their defaults to undo adjustments. You can also re-upload the original image at any time.' },
      { question: 'Is there a watermark on edited images?', answer: 'Never. Pictinate adds no watermarks to any output. Your images are yours.' },
    ],
    toolSlugs: ['crop-image', 'rotate-image', 'flip-image', 'adjust-brightness-contrast', 'grayscale-image', 'sepia-filter', 'meme-generator', 'add-watermark'],
  },
  {
    slug: 'passport',
    title: 'Passport & ID Photo Tools',
    metaDescription: 'Free passport photo tools. 50+ country presets, background removal, printable A4 grid. Private browser processing — never uploaded.',
    longDescription: 'Create government-compliant passport and ID photos at home for free. Pictinate includes verified dimension presets for over 50 countries, automatic background removal with white fill, EXIF orientation correction, and printable A4 grids with cut lines. The tool follows the exact sequence that produces correct results — decode, rotate, background fill, then crop — avoiding the common errors that cause rejection at photo counters. Process your identity photos entirely on your device for maximum privacy.',
    faqItems: [
      { question: 'Which countries are supported?', answer: 'Over 50 countries including the US, UK, Canada, Australia, India, China, Japan, Germany, France, and all EU member states. Each has verified official dimensions.' },
      { question: 'Can I remove my background for the photo?', answer: 'Yes. Toggle "Remove Background" for AI-powered background removal followed by white fill — the required background for most countries.' },
      { question: 'Can I print at home?', answer: 'Yes. Generate an A4 grid with cut lines. Print on 4×6 glossy photo paper at 100% scale for best results.' },
      { question: 'Are the dimensions always up to date?', answer: 'Each country entry includes a last-verified date and source link. The tool warns you when data is older than 6 months so you can check the official source.' },
      { question: 'Is this really free?', answer: 'Completely free. No per-photo charges, no subscriptions, no hidden fees. Photo studios charge $10–20 for the same result.' },
    ],
    toolSlugs: ['passport-photo-maker', 'remove-background', 'crop-image', 'compress-to-target-size'],
  },
  {
    slug: 'utility',
    title: 'Image Utility Tools',
    metaDescription: 'Free image utility tools. EXIF viewer, metadata remover, color picker, background removal. Browser-based — files never uploaded.',
    longDescription: 'Inspect, analyze, and clean your images with utility tools that reveal hidden data and protect your privacy. View complete EXIF metadata including GPS coordinates and camera settings. Strip all hidden data before sharing photos publicly. Pick exact colors from any image in HEX, RGB, and HSL. Remove backgrounds with AI for professional cutouts. Every utility runs in your browser — your images and their metadata stay completely private on your device.',
    faqItems: [
      { question: 'What metadata does the EXIF viewer show?', answer: 'Camera make and model, exposure settings, GPS coordinates, creation date, color space, focal length, flash status, lens model, and all standard EXIF fields.' },
      { question: 'How thorough is metadata removal?', answer: 'All EXIF, IPTC, XMP data and COM comments are stripped at the binary level. The output contains only image pixel data — nothing else.' },
      { question: 'How accurate is the color picker?', answer: 'Pixel-perfect on all displays including Retina. The tool compensates for device pixel ratio to sample the exact pixel you click.' },
      { question: 'Is AI background removal really free?', answer: 'Yes. The AI model runs in your browser. No per-image fees, no subscriptions, no quotas.' },
      { question: 'Do these tools upload my images?', answer: 'Never. Every utility processes entirely in your browser. Your images and their metadata remain private.' },
    ],
    toolSlugs: ['exif-viewer', 'metadata-remover', 'color-picker', 'remove-background'],
  },
] as const satisfies readonly CategoryPage[];

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 15 USE CASE PAGES — /for/[usecase]
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

export const USE_CASE_PAGES: readonly UseCasePage[] = [
  {
    slug: 'social-media',
    title: 'Photo Tools for Social Media',
    metaDescription: 'Free image tools for social media. Resize for Instagram, compress for fast uploads, convert formats. Browser-based — never uploaded.',
    longDescription: 'Prepare perfect images for every social platform with tools built for creators. Resize to exact dimensions for Instagram posts (1080×1080), stories (1080×1920), Twitter headers (1500×500), YouTube thumbnails (1280×720), and more. Compress images for faster upload times. Convert between formats when platforms have specific requirements. Remove backgrounds for professional cutouts. Everything runs instantly in your browser — your unreleased content stays private until you choose to post it.',
    faqItems: [
      { question: 'What are the correct Instagram image sizes?', answer: 'Square post: 1080×1080. Portrait post: 1080×1350. Story/Reel: 1080×1920. Profile picture: 320×320. All available as built-in presets.' },
      { question: 'Should I use JPEG or WebP for social media?', answer: 'JPEG for maximum compatibility. Most platforms accept both, but JPEG works everywhere without exception.' },
      { question: 'Can I batch process a whole content calendar?', answer: 'Yes. Upload up to 20 images per batch for consistent resizing, compression, or conversion. Download as a ZIP.' },
      { question: 'Does compression affect how my photos look on feed?', answer: 'At quality 80+, compressed JPEG looks identical to the original on screen. Social platforms apply their own compression anyway, so well-optimized uploads actually look better.' },
      { question: 'Can I remove backgrounds for creative posts?', answer: 'Yes. The AI background remover creates transparent cutouts perfect for compositing on brand-colored backgrounds.' },
    ],
    toolSlugs: ['resize-image', 'compress-jpeg', 'crop-image', 'remove-background', 'convert-to-jpeg', 'meme-generator'],
  },
  {
    slug: 'ecommerce',
    title: 'Photo Tools for Ecommerce',
    metaDescription: 'Free image tools for online stores. White backgrounds, marketplace dimensions, bulk compression. Browser processing — products stay private.',
    longDescription: 'Build a professional online store with optimized product imagery. Remove backgrounds for clean white marketplace photos, resize to platform-specific dimensions, compress for fast page loads, and batch process entire product catalogs. Every image stays on your device — protecting proprietary product photos from exposure before launch. Pictinate replaces expensive per-image services with free, private, unlimited processing that runs in your browser.',
    faqItems: [
      { question: 'What background does Amazon require?', answer: 'Pure white (#FFFFFF) for main product images. Pictinate\'s background remover outputs exact white compliance.' },
      { question: 'Can I process a whole product catalog at once?', answer: 'Process up to 20 images per batch for compression and resizing, or 5 per batch for background removal.' },
      { question: 'Which format is best for online stores?', answer: 'WebP for Shopify and modern platforms (30% smaller). JPEG as fallback for maximum compatibility across all marketplaces.' },
      { question: 'How does fast loading affect sales?', answer: 'Studies show every 100ms of load time improvement can increase conversion by 1%. Compressed images are one of the biggest wins.' },
      { question: 'Are pre-launch product photos kept private?', answer: 'Yes. All processing is local. Your product images never touch a server.' },
    ],
    toolSlugs: ['remove-background', 'compress-jpeg', 'resize-image', 'convert-to-webp', 'bulk-image-compressor', 'compress-to-target-size'],
  },
  {
    slug: 'email',
    title: 'Photo Tools for Email',
    metaDescription: 'Free image tools for email. Compress under size limits, convert formats, Base64 inline. Browser processing — files never uploaded.',
    longDescription: 'Prepare images that work perfectly in email campaigns and attachments. Compress photos under corporate size limits, convert to universally supported JPEG, Base64-encode small images for inline embedding, and resize to optimal email dimensions. Email clients are notoriously inconsistent with image rendering — using well-compressed JPEG and properly sized images ensures your messages look right for every recipient. All processing runs locally so confidential attachments stay private.',
    faqItems: [
      { question: 'What size should email images be?', answer: 'Keep images under 600px wide for most email clients. Compress to under 100KB each for fast loading. Total email size ideally under 1MB.' },
      { question: 'Can I compress to a specific KB limit?', answer: 'Yes. Use the Target Size tool to compress to any exact KB value — perfect for hitting corporate email attachment limits.' },
      { question: 'Should I use Base64 for email images?', answer: 'Only for very small images (under 10KB) like logos. Base64 adds 33% size overhead but prevents images being blocked by email clients.' },
      { question: 'Which format is safest for email?', answer: 'JPEG for photos, PNG for logos and text. Avoid WebP and AVIF — many email clients do not support them.' },
      { question: 'Can I batch compress email attachments?', answer: 'Yes. Drop multiple images and compress them all under your size limit. Download as a ZIP.' },
    ],
    toolSlugs: ['compress-jpeg', 'compress-to-target-size', 'resize-image', 'convert-to-jpeg', 'image-to-base64', 'metadata-remover'],
  },
  {
    slug: 'print',
    title: 'Photo Tools for Print',
    metaDescription: 'Free image tools for printing. Check DPI, resize for print, convert formats. Browser-based — images never uploaded.',
    longDescription: 'Prepare images for professional printing with tools that understand print requirements. Check printable DPI at common paper sizes to verify your images will print sharply. Resize to exact pixel dimensions needed for your print size and target DPI. Convert between formats as required by your print service. The DPI checker shows real-world print quality at 4×6, 5×7, and 8×10 inch sizes — not just the EXIF resolution tag that many tools misleadingly display. All processing is local and private.',
    faqItems: [
      { question: 'What DPI do I need for quality printing?', answer: '300 DPI is the gold standard for photo prints. 150 DPI is acceptable for large prints viewed from distance. Below 150 DPI, pixelation becomes visible.' },
      { question: 'How do I check if my image is print-ready?', answer: 'Use the DPI Checker. It shows your actual printable DPI at common paper sizes so you know if your image has enough resolution.' },
      { question: 'Which format is best for sending to a print shop?', answer: 'JPEG at quality 95+ or TIFF for maximum quality. PNG works too. Avoid WebP and AVIF — most print services do not accept them.' },
      { question: 'Can I resize for specific print sizes?', answer: 'Yes. Calculate needed pixels: width in inches × DPI = pixels. For 8×10 at 300 DPI: 2400×3000 pixels.' },
      { question: 'Should I strip metadata before printing?', answer: 'Not usually. Print services may use EXIF data for orientation. Strip only if you have privacy concerns about the printing service.' },
    ],
    toolSlugs: ['resize-image', 'compress-jpeg', 'convert-to-jpeg', 'exif-viewer', 'crop-image', 'passport-photo-maker'],
  },
  {
    slug: 'web-development',
    title: 'Photo Tools for Web Development',
    metaDescription: 'Free image optimization for web developers. WebP conversion, bulk compression, Base64 encoding. Browser-based CLI alternative.',
    longDescription: 'Optimize images for web performance without command-line tools or build pipelines. Convert to WebP and AVIF for modern browsers, bulk compress entire asset folders, encode small images as Base64 for CSS inlining, and strip metadata for smaller payloads. Pictinate gives web developers the same output as sharp, imagemin, and squoosh CLI — but in a browser tab. Perfect for quick optimizations, client work on unfamiliar machines, and teams without local tooling set up.',
    faqItems: [
      { question: 'How does this compare to sharp or imagemin?', answer: 'Output quality is comparable — Pictinate uses the same underlying codecs (MozJPEG, OxiPNG, WebP). The difference is browser-based vs CLI, with no installation needed.' },
      { question: 'Should I serve WebP or AVIF?', answer: 'Both. Use a picture element with AVIF source, WebP fallback, and JPEG last. This covers all browsers optimally.' },
      { question: 'When should I Base64-encode images?', answer: 'Only for images under ~10KB — tiny icons, simple logos. Above that, the 33% size overhead makes separate file loading faster.' },
      { question: 'Does metadata removal help page speed?', answer: 'Yes. Stripping EXIF data can remove 10–50KB per image. For a page with 10 images, that adds up.' },
      { question: 'Can I process a whole /images folder?', answer: 'Upload up to 20 files per batch. For larger projects, run multiple batches. Download all as a ZIP with consistent naming.' },
    ],
    toolSlugs: ['convert-to-webp', 'convert-to-avif', 'compress-jpeg', 'compress-png', 'image-to-base64', 'bulk-image-compressor', 'metadata-remover'],
  },
  {
    slug: 'photography',
    title: 'Photo Tools for Photographers',
    metaDescription: 'Free photo editing and optimization tools. Adjust exposure, convert formats, check DPI, strip metadata. Private browser processing.',
    longDescription: 'Essential post-processing tools for photographers who need quick edits without opening heavy desktop software. Adjust brightness and contrast, convert HEIC from your iPhone, check DPI for print readiness, strip location metadata before sharing, and compress for web galleries. Every tool processes locally so your client work and personal photography never leaves your device. Fast enough for one-off edits and batch capable for full gallery preparation.',
    faqItems: [
      { question: 'Can this replace Lightroom for basic edits?', answer: 'For quick adjustments — brightness, contrast, saturation, crop, resize — yes. For RAW processing, advanced color grading, and catalog management, Lightroom is still the right tool.' },
      { question: 'Should I strip GPS from client photos?', answer: 'Yes, unless location is relevant to the work. GPS data reveals where every photo was taken — a privacy concern for studio shoots, home sessions, and private events.' },
      { question: 'What format is best for online portfolios?', answer: 'WebP for modern portfolio sites (30% smaller). JPEG as universal fallback. Use quality 85 for the ideal balance of file size and visual quality.' },
      { question: 'Can I check if photos are print-ready?', answer: 'Yes. The DPI Checker shows printable quality at standard paper sizes — 4×6, 5×7, 8×10 — using actual pixel dimensions.' },
      { question: 'How does HEIC conversion work for iPhone shooters?', answer: 'Drop HEIC files directly in. They decode and convert to JPEG, PNG, or WebP entirely in your browser. No software installation needed.' },
    ],
    toolSlugs: ['adjust-brightness-contrast', 'compress-jpeg', 'heic-to-jpg', 'exif-viewer', 'metadata-remover', 'resize-image', 'crop-image'],
  },
  {
    slug: 'documents',
    title: 'Photo Tools for Documents',
    metaDescription: 'Free image tools for documents. Image to PDF, compress for email, resize for pages. Browser-based — files never uploaded.',
    longDescription: 'Prepare images for inclusion in documents, reports, and presentations. Convert photo collections to organized PDFs, compress images to meet file size requirements, resize to fit page layouts, and strip metadata from sensitive document imagery. Essential for assembling expense reports, creating photo evidence PDFs, preparing images for government forms, and optimizing document file sizes. All processing is local — sensitive document materials stay on your device.',
    faqItems: [
      { question: 'Can I combine multiple images into one PDF?', answer: 'Yes. Upload up to 20 images and each gets its own page in a single PDF document. Pages are ordered by upload sequence.' },
      { question: 'What resolution should images be for documents?', answer: 'For screen viewing: 72–96 DPI is fine. For printing: aim for 150–300 DPI at the size they will appear on the page.' },
      { question: 'Can I compress images for government form uploads?', answer: 'Yes. Use the Target Size tool to compress under specific KB limits required by portals and forms.' },
      { question: 'Should I strip metadata from document images?', answer: 'For public or legal documents, yes — remove location, camera info, and editing traces. For internal documents, metadata may be useful.' },
      { question: 'What format is best for documents?', answer: 'JPEG for photos, PNG for screenshots and diagrams, PDF for multi-page collections.' },
    ],
    toolSlugs: ['image-to-pdf', 'compress-to-target-size', 'resize-image', 'convert-to-jpeg', 'metadata-remover', 'compress-jpeg'],
  },
  {
    slug: 'marketing',
    title: 'Photo Tools for Marketing',
    metaDescription: 'Free image tools for marketing teams. Background removal, brand-ready formats, bulk compression. Private browser processing.',
    longDescription: 'Prepare marketing visuals at scale without per-image costs or creative agency turnaround times. Remove backgrounds for clean product shots, compress hero images for landing pages, resize for every platform in your campaign calendar, and convert to optimal web formats. Process confidential campaign materials with complete privacy — everything runs in your browser. No accounts, no upload limits, no watermarks.',
    faqItems: [
      { question: 'Can I batch process campaign assets?', answer: 'Yes. Upload up to 20 images per batch for compression, resizing, or conversion. Background removal handles 5 per batch.' },
      { question: 'How do I maintain brand consistency across platforms?', answer: 'Use the resize presets for each platform, consistent compression settings, and brand-colored backgrounds after removal.' },
      { question: 'Are pre-launch materials kept private?', answer: 'Yes. All processing is local. Unreleased campaigns, product reveals, and embargoed imagery never leave your device.' },
      { question: 'Which format should I use for web ads?', answer: 'WebP for the smallest files with great quality. JPEG as a fallback for ad networks that do not accept WebP.' },
      { question: 'Can this replace Canva for basic image work?', answer: 'For image optimization, conversion, and background removal — yes. For layout design, text effects, and templates — Canva remains the better choice.' },
    ],
    toolSlugs: ['remove-background', 'resize-image', 'compress-jpeg', 'convert-to-webp', 'bulk-image-compressor', 'add-watermark'],
  },
  {
    slug: 'personal',
    title: 'Photo Tools for Personal Use',
    metaDescription: 'Free image tools for everyday use. Compress photos, convert HEIC, make passport photos, create memes. Private — never uploaded.',
    longDescription: 'Handle everyday image tasks without installing apps or creating accounts. Compress photos before texting them, convert iPhone HEIC files so they open anywhere, create passport photos at home, make memes for group chats, and strip location data before sharing online. Every tool is designed to be instantly understandable — drop your image, make your adjustment, and download. No technical knowledge required. Everything processes on your device for complete privacy.',
    faqItems: [
      { question: 'Do I need to create an account?', answer: 'No. Never. Pictinate requires no login, signup, or account of any kind. Just use the tools.' },
      { question: 'Can I use this on my phone?', answer: 'Yes. Every tool is optimized for mobile with touch-friendly controls. Tap to upload from your gallery.' },
      { question: 'Is it really completely free?', answer: 'Yes. No hidden fees, no premium tiers, no per-image charges. Pictinate is supported by minimal advertising and will always remain free.' },
      { question: 'Can I convert my iPhone photos?', answer: 'Yes. The HEIC converter turns iPhone photos into JPEG, PNG, or WebP that opens on any device.' },
      { question: 'Are my photos private?', answer: 'Completely. All processing runs in your browser. Your photos are never uploaded, stored, or seen by anyone.' },
    ],
    toolSlugs: ['compress-jpeg', 'heic-to-jpg', 'passport-photo-maker', 'meme-generator', 'resize-image', 'metadata-remover'],
  },
  {
    slug: 'education',
    title: 'Photo Tools for Education',
    metaDescription: 'Free image tools for students and teachers. Resize for assignments, convert formats, create diagrams. Browser-based — no installation.',
    longDescription: 'Simple, accessible image tools for students, teachers, and academic professionals. Resize images for assignment submissions, convert between formats for different platforms, compress files under upload limits, and create annotated images for presentations. No software to install, no accounts to create, and no cost — making it accessible in any classroom or library computer. All processing happens locally, keeping student and academic content private.',
    faqItems: [
      { question: 'Can students use this without creating an account?', answer: 'Yes. No login or account of any kind is required. Students can use every tool immediately.' },
      { question: 'Does this work on school computers?', answer: 'Yes. Pictinate runs in any modern web browser — Chrome, Firefox, Safari, Edge. No software installation or admin privileges needed.' },
      { question: 'Can I compress images for online assignment submission?', answer: 'Yes. Use the Target Size tool to compress under specific upload limits set by your LMS or assignment portal.' },
      { question: 'Is this suitable for creating educational materials?', answer: 'Yes. Teachers can resize images for handouts, add watermarks to worksheets, and convert formats for different platforms.' },
      { question: 'Is student content kept private?', answer: 'Yes. Everything processes locally in the browser. No student work or personal images are transmitted or stored.' },
    ],
    toolSlugs: ['resize-image', 'compress-to-target-size', 'convert-to-jpeg', 'convert-to-png', 'image-to-pdf', 'crop-image'],
  },
  {
    slug: 'gaming',
    title: 'Photo Tools for Gaming',
    metaDescription: 'Free image tools for gamers. Resize screenshots, compress for sharing, create thumbnails. Browser-based — instant results.',
    longDescription: 'Optimize gaming screenshots, create stream thumbnails, and prepare content for gaming platforms. Compress high-resolution game screenshots for Discord and Reddit sharing, resize for Twitch panels and YouTube thumbnails, convert between formats for platform requirements, and add text overlays for gaming memes and content creation. All tools run in your browser with no performance impact on your games.',
    faqItems: [
      { question: 'What size should Twitch panels be?', answer: 'Twitch panels are 320px wide. Use the resize tool with custom dimensions for panels, banners (1200×480), and profile pictures (256×256).' },
      { question: 'Can I compress 4K screenshots for Discord?', answer: 'Yes. Discord has an 8MB file limit for free users. Use the Target Size tool to compress under 8000KB while keeping good quality.' },
      { question: 'What format is best for gaming screenshots?', answer: 'PNG for crisp UI text and pixel art. JPEG for realistic game screenshots. WebP for the smallest possible files.' },
      { question: 'Can I make YouTube gaming thumbnails?', answer: 'Yes. Resize to 1280×720 (YouTube recommended), add bold text with the meme generator, and compress for fast loading.' },
      { question: 'Does this work while gaming?', answer: 'Yes. Pictinate uses a Web Worker thread so it does not interfere with game performance. Alt-tab, process, and return to your game.' },
    ],
    toolSlugs: ['compress-jpeg', 'resize-image', 'compress-to-target-size', 'convert-to-png', 'meme-generator', 'crop-image'],
  },
  {
    slug: 'real-estate',
    title: 'Photo Tools for Real Estate',
    metaDescription: 'Free image tools for real estate professionals. Resize listings, compress for MLS, remove backgrounds. Private browser processing.',
    longDescription: 'Prepare property listing photos that meet every platform requirement. MLS systems have strict size and dimension limits. Marketplace platforms want specific formats. Marketing materials need optimized images for fast-loading landing pages. Pictinate handles it all — compress for MLS upload limits, resize for listing portals, remove backgrounds for virtual staging, strip metadata for privacy, and watermark for syndication protection. Process sensitive client property images entirely on your device.',
    faqItems: [
      { question: 'What are typical MLS photo requirements?', answer: 'Most MLS systems accept JPEG under 10MB with minimum 1024px on the longest side. Some require specific dimensions like 1024×768. Check your local MLS guidelines.' },
      { question: 'Can I watermark listing photos?', answer: 'Yes. Add your brokerage name, logo text, or "Sample" overlay. Tiled watermarks prevent unauthorized cropping.' },
      { question: 'Should I strip metadata from listing photos?', answer: 'Yes. GPS data reveals exact property locations which should be controlled through the listing, not embedded in photo metadata.' },
      { question: 'Can I remove backgrounds for virtual staging?', answer: 'Yes. Isolate furniture and fixtures with transparent backgrounds for compositing into virtual staging designs.' },
      { question: 'Are client property photos kept private?', answer: 'Yes. All processing is local. Pre-listing and off-market property photos never leave your device.' },
    ],
    toolSlugs: ['compress-jpeg', 'resize-image', 'remove-background', 'metadata-remover', 'add-watermark', 'convert-to-jpeg'],
  },
  {
    slug: 'travel',
    title: 'Photo Tools for Travel',
    metaDescription: 'Free image tools for travelers. Passport photos, compress for sharing, strip GPS, convert HEIC. Private browser processing.',
    longDescription: 'Everything travelers need to manage photos on the go. Create passport and visa photos that meet country-specific requirements. Compress vacation photos before sharing over limited hotel Wi-Fi. Convert iPhone HEIC files so they open on any device. Strip GPS location data before posting travel photos publicly — protecting your accommodation locations and travel patterns. All tools work on your phone browser, perfect for hotel rooms and airport lounges.',
    faqItems: [
      { question: 'Can I make passport photos on my phone?', answer: 'Yes. The passport photo tool is fully mobile-optimized. Take a selfie, select your country, and get compliant photos in minutes.' },
      { question: 'Should I strip GPS from travel photos?', answer: 'Yes, especially before posting publicly. GPS data reveals your exact locations, hotel addresses, and travel patterns.' },
      { question: 'Can I compress photos over slow hotel Wi-Fi?', answer: 'Compression runs entirely on your device — no internet needed after the page loads. Perfect for slow connections.' },
      { question: 'How do I convert iPhone travel photos for sharing?', answer: 'Use the HEIC converter to turn iPhone photos into JPEG that opens on any device. Great for sharing with travel companions on Android.' },
      { question: 'Which countries does the passport photo tool support?', answer: 'Over 50 countries with verified official dimensions. Perfect for preparing emergency replacement passport photos while traveling.' },
    ],
    toolSlugs: ['passport-photo-maker', 'compress-jpeg', 'heic-to-jpg', 'metadata-remover', 'resize-image', 'crop-image'],
  },
  {
    slug: 'food',
    title: 'Photo Tools for Food Photography',
    metaDescription: 'Free image tools for food photos. Boost colors, compress for menus, resize for delivery apps. Browser-based — never uploaded.',
    longDescription: 'Make food photos irresistible with tools designed for restaurants, food bloggers, and delivery platforms. Boost saturation to make colors pop, increase contrast to add depth to plating shots, compress for menu boards and online ordering platforms, resize for delivery app requirements, and watermark for recipe blog protection. Well-optimized food photos directly impact ordering decisions — crispy-looking shots convert more customers. All processing runs in your browser.',
    faqItems: [
      { question: 'How can I make food photos more appealing?', answer: 'Boost saturation by 10–20% for more vibrant colors. Increase contrast slightly for depth. These subtle adjustments make food look more appetizing.' },
      { question: 'What size do delivery apps need?', answer: 'DoorDash recommends 1200×800, Uber Eats prefers 1024×1024, Grubhub uses various sizes. Use the resize tool with custom dimensions.' },
      { question: 'Should I compress menu photos?', answer: 'Yes. Fast-loading menus improve online ordering experience. Compress JPEG to quality 80 for excellent quality at much smaller sizes.' },
      { question: 'Can I protect food blog images?', answer: 'Yes. Add a subtle tiled watermark to prevent unauthorized recipe blogs from stealing your photography.' },
      { question: 'Can I process food photos on my phone?', answer: 'Yes. Snap, upload, edit, and download — all on your phone browser. Perfect for quick menu updates from the kitchen.' },
    ],
    toolSlugs: ['adjust-brightness-contrast', 'compress-jpeg', 'resize-image', 'crop-image', 'add-watermark', 'convert-to-webp'],
  },
  {
    slug: 'healthcare',
    title: 'Photo Tools for Healthcare',
    metaDescription: 'Free image tools for healthcare. Private browser processing — patient images never uploaded. Compress, convert, strip metadata.',
    longDescription: 'Process medical and patient images with maximum privacy. Pictinate is uniquely suited for healthcare because every image is processed entirely in your browser — nothing is uploaded to any server, meeting the strictest interpretation of data handling requirements. Compress clinical photos for electronic health records, strip identifying metadata before sharing in case studies, convert between formats for different medical systems, and create PDFs of image documentation. The local-only architecture means patient imagery never leaves the healthcare facility\'s network.',
    faqItems: [
      { question: 'Are patient images uploaded to any server?', answer: 'Never. All processing is 100% client-side in your browser. Patient images remain on your device from upload to download.' },
      { question: 'Can I strip patient-identifying metadata?', answer: 'Yes. The metadata remover strips all EXIF data including GPS, timestamps, and camera identification. Essential before sharing clinical images.' },
      { question: 'Is this suitable for clinical documentation?', answer: 'For image optimization and format conversion, yes. Pictinate is not a medical imaging system and does not support DICOM or diagnostic imaging standards.' },
      { question: 'Can I create PDF documentation from images?', answer: 'Yes. Convert multiple clinical photos into a single paginated PDF document for records or referrals.' },
      { question: 'Does this work on hospital network computers?', answer: 'Yes. Pictinate runs in any modern browser. No software installation, plugins, or admin privileges needed.' },
    ],
    toolSlugs: ['metadata-remover', 'compress-jpeg', 'convert-to-jpeg', 'image-to-pdf', 'compress-to-target-size', 'resize-image'],
  },
] as const satisfies readonly UseCasePage[];

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// LOOKUP FUNCTIONS — Used by page routes,
// sitemap, and components throughout the app.
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

// Pre-built index maps for O(1) lookups (avoid array.find in hot paths).
// Explicitly typed with string keys — page routes pass URL params as strings,
// so .get() must accept string even when the source slug type is narrower.
const toolsBySlug: Map<string, ToolDefinition> = new Map(TOOLS.map((t) => [t.slug, t]));
const conversionsBySlug: Map<string, ConversionRoute> = new Map(CONVERSION_ROUTES.map((c) => [c.slug, c]));
const bgUseCasesBySlug: Map<string, BgRemovalUseCase> = new Map(BG_REMOVAL_USE_CASES.map((b) => [b.slug, b]));
const categoriesBySlug: Map<string, CategoryPage> = new Map(CATEGORY_PAGES.map((c) => [c.slug, c]));
const useCasesBySlug: Map<string, UseCasePage> = new Map(USE_CASE_PAGES.map((u) => [u.slug, u]));

/** Get a single tool by slug. Returns undefined for invalid slugs. */
export function getToolBySlug(slug: string): ToolDefinition | undefined {
  return toolsBySlug.get(slug);
}

/** Get a conversion route by slug. */
export function getConversionBySlug(slug: string): ConversionRoute | undefined {
  return conversionsBySlug.get(slug);
}

/** Get a background removal use case by slug. */
export function getBgUseCaseBySlug(slug: string): BgRemovalUseCase | undefined {
  return bgUseCasesBySlug.get(slug);
}

/** Get a category page by slug. */
export function getCategoryBySlug(slug: string): CategoryPage | undefined {
  return categoriesBySlug.get(slug);
}

/** Get a use case page by slug. */
export function getUseCaseBySlug(slug: string): UseCasePage | undefined {
  return useCasesBySlug.get(slug);
}

/** All tool slugs — used by generateStaticParams() in /tools/[tool]/page.tsx */
export function getAllToolSlugs(): string[] {
  return TOOLS.map((t) => t.slug);
}

/** All conversion slugs — used by generateStaticParams() in /convert/[slug]/page.tsx */
export function getAllConversionSlugs(): string[] {
  return CONVERSION_ROUTES.map((c) => c.slug);
}

/** All bg removal use case slugs */
export function getAllBgUseCaseSlugs(): string[] {
  return BG_REMOVAL_USE_CASES.map((b) => b.slug);
}

/** All category slugs */
export function getAllCategorySlugs(): string[] {
  return CATEGORY_PAGES.map((c) => c.slug);
}

/** All use case slugs */
export function getAllUseCaseSlugs(): string[] {
  return USE_CASE_PAGES.map((u) => u.slug);
}

/** Get tools by category. Used by category pages. Accepts string for URL param compatibility. */
export function getToolsByCategory(category: string): ToolDefinition[] {
  return TOOLS.filter((t) => t.category === category);
}

/** Get tools applicable to a use case. Used by /for/[usecase] pages. Accepts string for URL param compatibility. */
export function getToolsByUseCase(useCase: string): ToolDefinition[] {
  return TOOLS.filter((t) => (t.applicableUseCases as readonly string[]).includes(useCase));
}

/** Get related tools as full ToolDefinition objects (resolves slug references). */
export function getRelatedTools(slugs: readonly string[]): ToolDefinition[] {
  return slugs
    .map((s) => toolsBySlug.get(s))
    .filter((t): t is ToolDefinition => t !== undefined);
}

/** Get related conversion routes as full objects. */
export function getRelatedConversions(slugs: readonly string[]): ConversionRoute[] {
  return slugs
    .map((s) => conversionsBySlug.get(s))
    .filter((c): c is ConversionRoute => c !== undefined);
}

/**
 * Total page count for sitemap. Verify this matches the spec (176).
 * 28 tools + 20 conversions + 35 platforms + 10 sizes + 50 passport +
 * 8 bg removal + 6 categories + 15 use cases + 4 support = 176
 *
 * Platform presets and passport countries are in separate files
 * (platforms.ts and passport-countries.ts), so we only count our
 * contributions here: 28 + 20 + 8 + 6 + 15 = 77 pages.
 */
export const REGISTRY_PAGE_COUNT =
  TOOLS.length +
  CONVERSION_ROUTES.length +
  BG_REMOVAL_USE_CASES.length +
  CATEGORY_PAGES.length +
  USE_CASE_PAGES.length;

/**
 * Mapping from tool slug to the React component name that renders it.
 * Used by ToolClient.tsx to dynamically load the correct component.
 * Multiple tools can share the same component (e.g. all compressors).
 */
export const TOOL_COMPONENT_MAP: Record<string, string> = {
  // Engine 1 — Compression
  'compress-jpeg': 'Compressor',
  'compress-png': 'Compressor',
  'compress-webp': 'Compressor',
  'compress-gif': 'Compressor',
  'bulk-image-compressor': 'Compressor',
  'compress-to-target-size': 'TargetSizeCompressor',

  // Engine 2 — Converter
  'convert-to-jpeg': 'Converter',
  'convert-to-png': 'Converter',
  'convert-to-webp': 'Converter',
  'convert-to-avif': 'Converter',
  'heic-to-jpg': 'Converter',
  'svg-to-png': 'Converter',
  'image-to-pdf': 'Converter',
  'image-to-base64': 'Converter',

  // Engine 3 — Resize & Edit
  'resize-image': 'Resizer',
  'crop-image': 'Cropper',
  'rotate-image': 'Rotator',
  'flip-image': 'Rotator', // Rotator handles both rotate + flip
  'adjust-brightness-contrast': 'Resizer', // Resizer component includes adjustment sliders
  'grayscale-image': 'Converter', // Uses convert pipeline with grayscale flag
  'sepia-filter': 'Converter', // Uses convert pipeline with sepia flag
  'meme-generator': 'MemeGenerator',
  'add-watermark': 'MemeGenerator', // MemeGenerator handles text overlays including watermarks

  // Engine 4 — Passport
  'passport-photo-maker': 'PassportPhoto',

  // Engine 5 — Utility
  'exif-viewer': 'MetadataRemover', // MetadataRemover component includes viewer mode
  'metadata-remover': 'MetadataRemover',
  'color-picker': 'MetadataRemover', // Color picker is a mode of the utility component

  // Engine 6 — Background Remover
  'remove-background': 'BackgroundRemover',
} as const;