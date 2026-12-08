import type { SkillSyllabusEntry } from '../../types/app';

export const PRO_SKILL_SYLLABI: Record<string, SkillSyllabusEntry> = {
  figma: {
    overview:
      'Master Figma from clean frame setup and responsive Auto-Layout to scalable component systems, interactive prototypes, and developer-ready handoff. Build the exact collaborative UI workflow expected by modern product teams.',
    keyTopics: [
      'Frames & Grids',
      'Auto-Layout',
      'Constraints & Resizing',
      'Design Tokens & Variables',
      'Components & Variants',
      'Interactive Prototyping',
      'Smart Animate & Flows',
      'Accessibility & Contrast',
      'Dev Mode Handoff',
      'Design System Governance',
    ],
    summarySheet: [
      'Use Frames (F) for screens and containers—never Groups (Ctrl/Cmd+G)—so Constraints and Auto-Layout work predictably.',
      'Auto-Layout mental model: Parent controls direction, gap, and padding; Children control Hug, Fill, or Fixed sizing.',
      'Name styles and variables semantically (surface/card, text/primary) rather than by raw color (blue-500) to support dark mode and theming.',
      'Build components with Boolean, Instance Swap, and Text properties to avoid combinatorial variant explosion.',
      'Test every flow at 360px mobile and 1440px desktop widths with WCAG AA contrast (>= 4.5:1 for body text) before Dev Handoff.',
      'Group handoff screens in clear Sections with flow starting points, annotations, and ready-for-dev status tags.',
    ],
    modules: [
      {
        title: 'Frames, Layout Grids & Responsive Constraints',
        minutes: 35,
        concept:
          'Frames are the structural backbone of Figma—they act like HTML divs with clipping, grids, and layout rules, whereas Groups merely bundle layers. Pairing an 8pt spacing grid with left/right/scale Constraints ensures your UI adapts across screen widths without manual nudging.',
        topics: [
          'Frames vs Groups',
          '8pt Spatial Grid System',
          'Column & Baseline Grids',
          'Constraints & Resizing',
          'Frames & Grids',
        ],
        summaryNotes: [
          'Press F for Frame; nest frames inside frames just like DOM containers.',
          'Set desktop screens to a 12-column grid (24px gutter, 72px margin) and mobile (360px) to 4 columns (16px margin/gutter).',
          'Use Left + Right constraints for fluid inputs/cards, and Center or Top + Right for floating action buttons.',
          'Hold Alt/Option while hovering to inspect pixel spacing against the 4px/8px scale.',
        ],
        exampleSnippet: `Frame Hierarchy (Dashboard Card):
Frame: Card_Container (Fill: #FFFFFF, Radius: 12, Padding: 16)
  ├─ Frame: Card_Header (Constraints: Left + Right)
  │    ├─ Text: Title (16px SemiBold)
  │    └─ Icon: More_Menu (Constraints: Top + Right)
  └─ Frame: Card_Metrics (Constraints: Left + Right, 8pt gap)`,
        commonMistake:
          'Using Groups instead of Frames for UI cards and buttons, which breaks responsive resizing and prevents padding or background fills. Always convert structural containers to Frames (Ctrl+Alt+G / Cmd+Option+G).',
        practiceTask:
          'Create a 360px mobile product listing screen and a 1280px desktop frame using an 8pt spacing grid, then test resizing a header bar and card container using Constraints.',
        checkQuestion:
          'When should you pin a layer with Left + Right constraints instead of Scale, and what happens to a button inside a card if you use Scale by mistake?',
      },
      {
        title: 'Auto-Layout & Fluid Component Structure',
        minutes: 45,
        concept:
          'Auto-Layout (Shift+A) brings CSS Flexbox behavior directly into Figma, automatically reflowing spacing when text grows, localizes, or wraps. Mastering Hug Contents vs. Fill Container eliminates broken buttons and overlapping cards during content changes.',
        topics: [
          'Auto-Layout',
          'Hug vs Fill vs Fixed',
          'Wrap & Min/Max Widths',
          'Absolute Positioning in Auto-Layout',
          'Nested Auto-Layout Stacks',
        ],
        summaryNotes: [
          'Press Shift+A on any selection to wrap it in an Auto-Layout frame; press Space-between in alignment for navbar split layouts.',
          'Outer page sections usually use Fixed width + Hug height; inner cards and text blocks use Fill Container horizontally.',
          'Set min-width and max-width on responsive cards inside Wrap Auto-Layout frames to create CSS-Grid-like reflow.',
          'Use Absolute Position (top-right toggle) for notification badges overlapping an avatar inside an Auto-Layout frame.',
        ],
        exampleSnippet: `Button Auto-Layout Spec:
- Direction: Horizontal | Align: Center-Center
- Width: Hug Contents | Height: Fixed (40px)
- Padding: 12px Top/Bottom, 20px Left/Right | Gap: 8px
- Label Text: Width = Hug Contents (Truncate off for buttons)`,
        commonMistake:
          'Leaving text layers inside a card set to Fixed width or Hug Contents instead of Fill Container, causing long translated text to overflow the card edge. Set body text inside Auto-Layout cards to Fill Container horizontally and Hug vertically.',
        practiceTask:
          'Build a responsive notification toast and a pricing card using nested Auto-Layout so that pasting a 3-line description smoothly expands the card height and pushes down the CTA button.',
        checkQuestion:
          'If a card has Horizontal Width = Fill Container and its parent frame has Width = Hug Contents, why does Figma collapse or override one of them?',
      },
      {
        title: 'Design Tokens, Variables & Reusable Components',
        minutes: 50,
        concept:
          'Scalable design systems separate raw palette values from semantic tokens using Figma Variables, and encapsulate UI patterns into Components with Variants and Properties. This lets a team restyle an entire product or switch Light/Dark modes in one click.',
        topics: [
          'Design Tokens & Variables',
          'Components & Variants',
          'Component Properties (Boolean/Text/Swap)',
          'Typography & Color Styles',
          'Slot Pattern for Flexible Cards',
        ],
        summaryNotes: [
          'Organize variables in two tiers: Primitives (blue/600 = #2563EB) and Semantic Tokens (bg/brand = {blue/600}).',
          'Create a main component (Ctrl+Alt+K / Cmd+Option+K) before duplicating; use Component Properties instead of extra variants for icon toggles or label overrides.',
          'Reserve Variants for visual state changes (Default, Hover, Focus, Disabled) or size scales (sm, md, lg).',
          'Keep typography scale consistent (e.g., 12 / 14 / 16 / 20 / 24 / 32px) with explicit line-height (1.4x–1.5x for body).',
        ],
        exampleSnippet: `Component Property Setup — InputField:
- Variant: State = [Default | Focus | Error | Disabled]
- Text Property: label = "Work Email"
- Boolean Property: showHelperText = true
- Instance Swap: leadingIcon = Icon/Mail`,
        commonMistake:
          'Creating 48 variants of a button for every combination of "has left icon", "has right icon", and "is loading". Instead, keep State/Size as Variants and use Boolean + Instance Swap properties.',
        practiceTask:
          'Create a Variable collection with Light and Dark modes (bg/primary, bg/surface, text/primary, border/subtle) and build a 4-state Button component using Variants and an optional icon Boolean property.',
        checkQuestion:
          'Why should semantic color variables reference primitive color variables rather than storing hex codes directly?',
      },
      {
        title: 'Interactive Prototyping, Micro-Interactions & Flows',
        minutes: 40,
        concept:
          'Prototypes validate usability and edge cases long before engineering writes code. By combining interactive component states, overlays, scrolling containers, and Smart Animate, you can test realistic user journeys in stakeholder reviews and user testing.',
        topics: [
          'Interactive Prototyping',
          'Smart Animate & Flows',
          'Interactive Component States',
          'Overlays, Modals & Drawers',
          'Variables & Conditional Logic',
        ],
        summaryNotes: [
          'Wire Hover/Pressed states directly inside the component set once so every instance inherits interactivity automatically.',
          'Smart Animate interpolates matching layer names across frames—keep layer names identical (e.g., "Progress_Bar") for smooth transitions.',
          'Use "Open Overlay" with background dim and "Close when clicking outside" for modals, dropdowns, and bottom sheets.',
          'Define named Flow Starting Points for distinct journeys (e.g., "Onboarding", "Checkout Error State") for clean review.',
        ],
        exampleSnippet: `Prototype Transition Cheat Sheet:
- Page navigation: On Click -> Navigate to -> Push / Dissolve (250ms, Ease Out)
- Button hover: While Hovering -> Change to Variant:Hover (150ms, Smart Animate)
- Mobile drawer: On Click -> Open Overlay -> Move In Right (300ms, Custom Bezier)
- Sticky navbar: Position = Sticky (scrolls until parent frame ends)`,
        commonMistake:
          'Animating dozens of disconnected full-page frames for simple toggle switches or tab bars, creating spaghetti noodles. Put micro-interactions inside Interactive Components and reserve frame-to-frame links for screen transitions.',
        practiceTask:
          'Build a 3-screen checkout prototype with an interactive toggle switch component, a scrollable item list, and a confirmation modal overlay with Smart Animate.',
        checkQuestion:
          'Why does Smart Animate sometimes cross-dissolve a shape instead of morphing its size or position smoothly?',
      },
      {
        title: 'Accessibility, Design System Governance & Dev Handoff',
        minutes: 40,
        concept:
          'A design only ships well when engineers have unambiguous specs, edge-case states, and accessible contrast verified upfront. Structuring files into clean pages, marking ready-for-dev sections, and documenting empty/loading/error states cuts engineering back-and-forth in half.',
        topics: [
          'Accessibility & Contrast',
          'Dev Mode Handoff',
          'Design System Governance',
          'Edge States (Empty/Loading/Error)',
          'Asset Export & SVG Hygiene',
        ],
        summaryNotes: [
          'Check contrast ratios (4.5:1 normal text, 3:1 large text/UI icons) and ensure touch targets are at least 44x44px on mobile.',
          'Flatten complex vector illustrations or outline strokes before exporting icons as 24x24 SVGs with clean viewBoxes.',
          'Always design Empty, Loading (skeleton), Error, and Long-Text overflow states next to the Happy Path screen.',
          'Organize file pages clearly: Cover, Ready for Dev, Components, Exploration/Archive; mark Sections "Ready for dev".',
        ],
        exampleSnippet: `Pre-Handoff Checklist:
[x] All colors & text linked to Styles/Variables (no raw hex overrides)
[x] Contrast verified >= 4.5:1 (AA)
[x] Empty, Loading, Error, and 2x-length text states included
[x] Icons named consistently (icon/arrow-right) & exportable as SVG
[x] Flow starting points + spec notes attached in Ready for Dev section`,
        commonMistake:
          'Handing off only the "ideal data" screen with 2-word names and perfect avatars, leaving developers to guess loading skeletons, error banners, and text truncation rules. Document all four UI states inside a dedicated spec frame.',
        practiceTask:
          'Audit an existing 3-screen design for WCAG AA contrast, convert raw hex fills to semantic variables, add Loading and Error state frames, and prepare a clean "Ready for Dev" Section.',
        checkQuestion:
          'What happens during SVG icon export if you leave unexpanded strokes or unflattened boolean operations inside an icon frame?',
      },
    ],
  },

  photoshop: {
    overview:
      'Learn non-destructive Photoshop editing from precision layer masks and high-end skin/product retouching to studio color grading and CMYK print-ready exports. Build reliable workflows used in e-commerce, advertising, and digital media studios.',
    keyTopics: [
      'Non-Destructive Layers & Smart Objects',
      'Layer Masking & Hair Selection',
      'Frequency Separation & Retouching',
      'Adjustment Layers & Curves',
      'Color Correction & Skin Tones',
      'Compositing & Lighting Match',
      'Blend Modes & Blend If',
      'Camera Raw Filter',
      'RGB vs CMYK Print Export',
      'Actions & Batch Automation',
    ],
    summarySheet: [
      'Never use the Eraser tool on pixel layers—use Layer Masks (white reveals, black conceals) so every edit stays reversible.',
      'Convert placed graphics and raw edits to Smart Objects before scaling or applying filters so pixel quality never degrades.',
      'Use Adjustment Layers (Curves, Hue/Saturation, Selective Color) clipped to a single layer (Alt/Option+Click border) instead of Image > Adjustments.',
      'In Curves, an S-curve adds contrast; lifting the bottom-left point creates matte blacks; always check skin tones on the CMYK/Vectorscope.',
      'For natural compositing, match three things first: perspective/horizon line, shadow softness/direction, and color temperature.',
      'Export Web as sRGB JPEG/WebP (72 PPI, pixel dimensions exact); export Print as 300 PPI TIFF/PDF with 3mm bleed in the printer CMYK profile.',
    ],
    modules: [
      {
        title: 'Non-Destructive Workflow, Smart Objects & Layer Masking',
        minutes: 40,
        concept:
          'Professional Photoshop work is defined by reversibility: pixels are never permanently deleted or crushed. Combining Smart Objects with soft-edged Layer Masks and Select and Mask lets you isolate complex subjects like hair and glass while keeping original pixels untouched.',
        topics: [
          'Non-Destructive Layers & Smart Objects',
          'Layer Masking & Hair Selection',
          'Select and Mask & Feathering',
          'Pen Tool Paths for Product Cutouts',
          'Clipping Masks',
        ],
        summaryNotes: [
          'Press D for default black/white mask colors, X to swap foreground/background, and \\ (backslash) to preview the red rubylith mask overlay.',
          'Hold Alt/Option + Click the mask thumbnail to inspect pure black-and-white mask edges and clean grey halos with a soft brush or Levels.',
          'Use Select Subject -> Select and Mask -> Refine Edge Brush exclusively on wispy hair/fur, and turn on Decontaminate Colors for clean edges.',
          'Use the Pen Tool (P) converted to a Vector Mask for hard-edged e-commerce products (bottles, shoes, electronics).',
        ],
        exampleSnippet: `E-Commerce Product Cutout Checklist:
1. Convert product layer to Smart Object
2. Trace hard edges with Pen Tool (P) -> Right-click > Create Vector Mask
3. Add 0.5px–1px feather in Properties panel to avoid razor-sharp cutout look
4. Place solid white or gradient studio backdrop underneath
5. Add separate Multiply shadow layer beneath product`,
        commonMistake:
          'Using the Eraser tool or hitting Delete on a selection to remove a background, which destroys edge pixels permanently. Always add a Layer Mask and paint with black/white so edges can be refined at any stage.',
        practiceTask:
          'Mask a portrait against a busy outdoor background using Select and Mask + Refine Edge Brush, place the subject onto a clean studio gradient, and eliminate color fringe.',
        checkQuestion:
          'Why does painting with 50% gray on a Layer Mask behave differently from lowering the layer Opacity to 50%?',
      },
      {
        title: 'Commercial Retouching & Frequency Separation',
        minutes: 45,
        concept:
          'Great retouching removes distractions—dust, stray hairs, harsh blemishes, fabric creases—without erasing natural skin or product texture. Separating high-frequency texture from low-frequency color/tone lets you smooth blotchy lighting while preserving crisp pores and fabric weave.',
        topics: [
          'Frequency Separation & Retouching',
          'Healing Brush vs Clone Stamp',
          'Dodge & Burn Contouring',
          'E-Commerce Product Cleanup',
          'Liquify with Smart Filters',
        ],
        summaryNotes: [
          'Do spot cleanup first on a blank layer ("Sample: Current & Below") using Healing Brush (J) for texture match and Clone Stamp (S) near hard edges.',
          'Frequency Separation: Low layer (Gaussian Blur until pores vanish) holds color/tone; High layer (Apply Image -> Subtract/Linear Light) holds crisp texture.',
          'Use 50% Gray Overlay Dodge & Burn layers with a 3%–5% Flow soft brush to even out shadows and highlights non-destructively.',
          'Apply Liquify on a Smart Object so garment silhouettes or product symmetry can be tweaked hours later.',
        ],
        exampleSnippet: `Frequency Separation (8-bit) Formula:
1. Duplicate layer twice: "Color (Low)" & "Texture (High)"
2. On Color (Low): Filter > Blur > Gaussian Blur (radius 4–8px)
3. On Texture (High): Image > Apply Image
   - Layer: Color (Low) | Blending: Subtract | Scale: 2 | Offset: 128
4. Set Texture (High) blend mode to Linear Light`,
        commonMistake:
          'Over-blurring skin or applying Gaussian Blur directly on the image, creating a plastic "airbrushed" look. Keep texture intact on the High Frequency layer and fix uneven tone using subtle Dodge & Burn.',
        practiceTask:
          'Retouch a portrait or fashion product photo on separate Healing, Frequency Separation, and 50% Gray Dodge & Burn layers while preserving natural skin/fabric texture.',
        checkQuestion:
          'In 8-bit Frequency Separation, why do we use Scale = 2 and Offset = 128 with Subtract blending mode?',
      },
      {
        title: 'Color Correction, Curves & Tone Matching',
        minutes: 45,
        concept:
          'Color correction establishes neutral balance and dynamic range, while color grading sets mood and brand consistency. Using Adjustment Layers—especially Curves, Levels, and Selective Color—alongside the Histogram ensures rich contrast without clipping highlights or crushing shadows.',
        topics: [
          'Adjustment Layers & Curves',
          'Color Correction & Skin Tones',
          'Histogram & Clipping Warnings',
          'Camera Raw Filter',
          'LUTs & Brand Color Consistency',
        ],
        summaryNotes: [
          'Hold Alt/Option while dragging Levels or Curves endpoints (or White/Black sliders in Camera Raw) to preview exact RGB channel clipping.',
          'Use the Curves gray eyedropper on a neutral gray/white surface (or Auto Color with Find Dark & Light Colors) to neutralize color casts fast.',
          'Check skin tones with the Info panel in CMYK readout: healthy skin usually has slightly more Yellow than Magenta, and Cyan roughly 1/3 to 1/5 of Magenta.',
          'Clip Adjustment Layers (Ctrl+Alt+G / Cmd+Option+G) to a single subject layer so background colors stay unaffected.',
        ],
        exampleSnippet: `3-Step Color Correction Workflow:
1. Exposure & Contrast: Curves layer -> set black/white points + gentle S-curve
2. White Balance: Curves or Color Balance -> neutralize gray/white highlights
3. Targeted Hue/Sat & Selective Color: tame oversaturated reds/oranges on skin`,
        commonMistake:
          'Applying Image > Adjustments directly to a pixel layer, baking in destructive tonal shifts and banding. Always use Adjustment Layers at 16-bit when doing heavy grading.',
        practiceTask:
          'Take an underexposed, warm-tinted indoor photo, balance white point and skin tones using Curves and Selective Color Adjustment Layers, and verify zero blown highlights.',
        checkQuestion:
          'How do you keep a Curves adjustment layer from affecting the background when correcting only the foreground product?',
      },
      {
        title: 'Realistic Compositing, Lighting & Blend Modes',
        minutes: 45,
        concept:
          'Convincing composites fail when cutout edges look pasted on or lighting directions clash. Matching perspective, atmospheric haze, contact shadows, and edge wrap using Blend Modes and Blend If makes separate photographs feel captured in a single frame.',
        topics: [
          'Compositing & Lighting Match',
          'Blend Modes & Blend If',
          'Contact & Cast Shadows',
          'Atmospheric Depth & Rim Light',
          'Smart Filters for Depth of Field',
        ],
        summaryNotes: [
          'Key Blend Modes: Multiply hides white (shadows/logos); Screen hides black (flares/smoke); Overlay/Soft Light boosts contrast from 50% gray.',
          'Hold Alt/Option while dragging "Blend If: Underlying Layer" sliders to split the triangle and feather highlights/shadows seamlessly.',
          'Paint two shadows for realism: a tight, dark Contact Shadow right under the object, and a softer, directional Cast Shadow matching the key light.',
          'Add subtle Rim Light using an Inner Glow or a clipped Exposure +2 layer masked to the light-facing edge.',
        ],
        exampleSnippet: `Natural Ground Shadow Stack:
- Layer 1 (Contact Shadow): Soft black brush, 85% opacity, Multiply, tight under base
- Layer 2 (Cast Shadow): Elliptical shape -> Gaussian Blur (18px) -> Multiply -> 35% opacity -> Color tinted slightly toward floor hue`,
        commonMistake:
          'Dropping a generic Drop Shadow Layer Style on a standing product, which makes it look like it is floating against a wall. Paint separate contact and perspective-matched cast shadows on the ground plane.',
        practiceTask:
          'Composite a beverage bottle or sneaker onto a street/tabletop background with matched color temperature, Blend If reflection on the ground, and dual contact + cast shadows.',
        checkQuestion:
          'What is the difference between adjusting a layer’s Opacity versus Fill when using Special 8 Blend Modes or Layer Styles?',
      },
      {
        title: 'Print Preparation, Color Profiles & Batch Automation',
        minutes: 35,
        concept:
          'Artwork that looks vibrant on a backlit sRGB screen can print muddy or clipped if sent in the wrong color space, resolution, or bleed setup. Setting up CMYK soft-proofing, 300 PPI print exports, and recorded Actions automates repetitive studio production safely.',
        topics: [
          'RGB vs CMYK Print Export',
          'Soft Proofing & Gamut Warning',
          'Bleed, Trim & Safe Margins',
          'Actions & Batch Automation',
          'Export As vs Save for Web',
        ],
        summaryNotes: [
          'Edit in RGB (or Adobe RGB/ProPhoto) where all filters work, then Soft Proof (Ctrl/Cmd+Y) with the printer CMYK profile (e.g., Coated FOGRA39 / SWOP) before final conversion.',
          'Print rule: 300 PPI at actual physical print inches/cm, plus 3mm (0.125 in) bleed on all four sides and 5mm safe inner margin for text.',
          'Never use pure 100% K (0,0,0,100) for large black print backgrounds—use Rich Black (e.g., C40 M30 Y30 K100) while keeping tiny body text at 100% K only.',
          'Record an Action + File > Automate > Batch (or Image Processor) to resize, sharpen, and export 100+ e-commerce SKUs in seconds.',
        ],
        exampleSnippet: `Print vs Web Export Spec:
- Web / Social: sRGB IEC61966-2.1 | 72 PPI (pixel dimensions exact) | WebP or JPEG 80%
- Print Poster (A4): 210x297mm + 3mm bleed = 216x303mm | 300 PPI | CMYK PDF/X-1a or Flattened TIFF`,
        commonMistake:
          'Converting a low-res 72 PPI web image to 300 PPI by resampling pixels up without checking actual detail, or forgetting to embed the sRGB profile on web exports so colors shift dull in browsers.',
        practiceTask:
          'Prepare a finished poster for print by setting up 3mm bleed guides, soft-proofing gamut warnings for CMYK, exporting a PDF/X-4 print file, and recording an Action to export a 1080x1350 sRGB Instagram version.',
        checkQuestion:
          'Why should small 9pt black text on a printed brochure use 100% K (C0 M0 Y0 K100) instead of Rich Black?',
      },
    ],
  },

  illustrator: {
    overview:
      'Master precision vector creation in Adobe Illustrator—from Bézier Pen tool geometry and geometric logo grids to expressive typography, scalable packaging, and press-ready CMYK vector exports. Produce crisp brand assets that scale infinitely from favicons to billboards.',
    keyTopics: [
      'Bézier Curves & Pen Tool',
      'Shape Builder & Pathfinder',
      'Geometric Logo Construction',
      'Artboards & Vector Grids',
      'Typography & Kerning',
      'Creating Outlines & Text Effects',
      'Appearance Panel & Graphic Styles',
      'Global Swatches & Spot Colors',
      'Packaging & Dielines',
      'Print PDF & SVG Export',
    ],
    summarySheet: [
      'Pen Tool golden rule: place Anchor Points only at curve extrema (top, bottom, left, right) with horizontal/vertical handles for silky-smooth curves.',
      'Use Shape Builder (Shift+M) for intuitive additive/subtractive logo construction, and Live Pathfinder (Alt/Option+Click) to keep shapes editable.',
      'Always define brand colors as Global Swatches so updating one swatch updates every object across all artboards instantly.',
      'Use the Appearance Panel to stack multiple strokes, fills, and live offset paths on a single live text or shape object.',
      'Before sending vector files to print: embed linked images, outline fonts (or package them), keep dielines on a non-printing spot-color layer, and add 3mm bleed.',
    ],
    modules: [
      {
        title: 'Bézier Geometry & Pen Tool Mastery',
        minutes: 45,
        concept:
          'Clean vector artwork relies on minimal anchor points and balanced Bézier handles, not hundreds of jagged points. Understanding smooth points, corner points, and handle retraction lets you trace any custom mark or illustration with mathematical precision.',
        topics: [
          'Bézier Curves & Pen Tool',
          'Anchor Points & Handle Control',
          'Curvature Tool vs Pen Tool',
          'Smart Guides & Snap to Point',
          'Stroke Profiles & Width Tool',
        ],
        summaryNotes: [
          'Place anchors at the 12, 3, 6, and 9 o’clock extrema of curves; fewer anchors always produce cleaner curves.',
          'Hold Shift while dragging handles to snap strictly to 0°, 45°, or 90°; hold Alt/Option to break a handle into a sharp corner.',
          'Hold Spacebar mid-click to reposition an anchor point before releasing the mouse button.',
          'Use the Width Tool (Shift+W) to add calligraphic variable stroke weight without expanding the path prematurely.',
        ],
        exampleSnippet: `Pen Tool Shortcut Survival Kit:
- P: Pen Tool | A: Direct Selection (edit anchors/handles)
- Shift+C: Anchor Point Tool (convert smooth <-> corner)
- Alt/Option + Drag handle: Break handle symmetry
- Ctrl/Cmd + Y: Outline View (inspect pure vector paths without fills)`,
        commonMistake:
          'Clicking 20 tiny straight segments around a curve or placing handles at random angles, resulting in lumpy wobbles. Switch to Outline View (Ctrl/Cmd+Y), delete redundant anchors with the Minus Pen (-), and place handles horizontally/vertically at curve peaks.',
        practiceTask:
          'Trace a complex brand emblem or botanical icon using fewer than 18 anchor points total, verifying clean geometry in Outline View (Ctrl/Cmd+Y).',
        checkQuestion:
          'Why does placing anchor points at the 0° and 90° extrema of a curve make it easier to edit symmetrically than placing them mid-arc?',
      },
      {
        title: 'Geometric Logo Construction & Shape Builder',
        minutes: 45,
        concept:
          'Most iconic logos are built by intersecting simple circles, rectangles, and golden-ratio grids rather than freehand drawing. Combining Shape Builder, Pathfinder, and Offset Path gives you razor-sharp geometric alignment and consistent negative space.',
        topics: [
          'Shape Builder & Pathfinder',
          'Geometric Logo Construction',
          'Artboards & Vector Grids',
          'Offset Path & Negative Space',
          'Expand Appearance & Path Cleanup',
        ],
        summaryNotes: [
          'Select overlapping shapes and press Shift+M (Shape Builder): drag across regions to merge, hold Alt/Option + Click to subtract.',
          'Use Object > Path > Offset Path to create uniform breathing room / cut-outs around overlapping strokes in a badge or monogram.',
          'Hold Alt/Option when clicking Pathfinder icons (Unite, Minus Front) to create non-destructive Compound Shapes you can still tweak.',
          'Always check Optical Balance in addition to mathematical centering (triangles and play icons need slight visual nudging).',
        ],
        exampleSnippet: `Monogram Logo Build Sequence:
1. Draw base grid using guides + circles/rectangles (Ctrl/Cmd+5 to turn paths into Guides)
2. Duplicate working artboard (Shift+O) before destructive merges
3. Merge & punch negative space with Shape Builder (Shift+M)
4. Expand strokes (Object > Expand) and Pathfinder > Unite final mark
5. Test legibility at 16px favicon size and 100% black-and-white`,
        commonMistake:
          'Leaving white shapes sitting on top of a colored mark to fake negative space, which breaks as soon as the logo is placed on a dark or patterned background. Always punch true transparent cutouts using Minus Front or Shape Builder.',
        practiceTask:
          'Construct an interlocking 2-letter geometric monogram on a grid using overlapping circles and Shape Builder, with true transparent negative-space gaps tested on both white and dark backgrounds.',
        checkQuestion:
          'What happens if a client puts a logo with white "cover-up" shapes onto a colored packaging box, and how do you fix it?',
      },
      {
        title: 'Vector Typography, Kerning & Custom Lettering',
        minutes: 40,
        concept:
          'Typography makes or breaks brand identity and packaging hierarchy. Knowing when to keep live text editable, how to optically kern display wordmarks, and how to convert and customize letterforms turns standard fonts into bespoke wordmarks.',
        topics: [
          'Typography & Kerning',
          'Creating Outlines & Text Effects',
          'Area Type vs Point Type',
          'Type on a Path & Touch Type',
          'Optical vs Metric Kerning',
        ],
        summaryNotes: [
          'Single click with Type Tool (T) = Point Type (best for headlines/logos); Click-and-drag = Area Type (best for paragraphs/packaging copy).',
          'Adjust letter spacing between pairs (Kerning) with Alt/Option + Left/Right Arrow; use Optical Kerning for mismatched display fonts.',
          'Never stretch type disproportionately with the Selection tool—keep proportions 100% or adjust Tracking/Font weight.',
          'Duplicate live type onto a hidden backup layer before running Type > Create Outlines (Ctrl/Cmd+Shift+O) so you still know the font later.',
        ],
        exampleSnippet: `Wordmark Polish Checklist:
- Keep backup live text layer ("_RAW_TYPE_DO_NOT_DELETE")
- Set base Tracking, then manually kern awkward pairs (AV, To, Wa, Ly)
- Create Outlines -> ungroup -> subtly extend ligatures or terminals with Direct Selection (A)
- Balance stroke thickness of custom tweaks to match stem width`,
        commonMistake:
          'Outlining body copy on a multi-page brochure unnecessarily, making late typo edits painful and slightly thickening small text on screen. Keep body text live and only outline logo wordmarks or when a print vendor specifically requires it.',
        practiceTask:
          'Take a 2-word brand name, pair a display serif with a clean sans-serif tagline, optically kern all letter pairs, and customize one ligature after creating outlines on a duplicate layer.',
        checkQuestion:
          'What is the practical difference between Kerning and Tracking when refining a brand wordmark?',
      },
      {
        title: 'Appearance Panel, Global Swatches & Scalable Illustration',
        minutes: 45,
        concept:
          'The Appearance Panel is Illustrator’s hidden superpower: it lets one single path hold multiple strokes, fills, gradients, and live effects simultaneously. Paired with Global Swatches and Recolor Artwork, you can test five brand colorways in seconds.',
        topics: [
          'Appearance Panel & Graphic Styles',
          'Global Swatches & Spot Colors',
          'Recolor Artwork',
          'Gradients & Freeform Gradients',
          'Clipping Masks & Opacity Masks',
        ],
        summaryNotes: [
          'Double-click any Swatch and check "Global" (marked with a white corner triangle) so future color tweaks cascade across the document.',
          'In the Appearance Panel, add multiple strokes (e.g., thick white outer sticker border behind a colored stroke) without duplicating objects.',
          'Save complex Appearance stacks as Graphic Styles to apply consistent offset shadows or badge treatments in one click.',
          'Use Edit > Edit Colors > Recolor Artwork to map an entire illustration onto a tight 4-color brand palette.',
        ],
        exampleSnippet: `Live Sticker / Badge Effect (Single Path in Appearance Panel):
1. Fill: Brand Coral (#FF5A36)
2. Stroke 1 (above Fill): 2pt Dark Navy
3. Stroke 2 (drag BELOW Fill): 10pt White, Round Join
4. Effect > Distort & Transform > Transform (Move X: 4px, Y: 4px) on bottom black Fill for crisp drop shadow`,
        commonMistake:
          'Duplicating shapes 3 times and stacking them behind each other to make layered outlines or drop shadows, creating a maintenance nightmare when the shape changes. Build layered effects inside the Appearance Panel on a single object.',
        practiceTask:
          'Create an editable vector badge or icon set using Global Swatches and a multi-stroke/shadow Appearance stack, save it as a Graphic Style, and generate two alternate color themes with Recolor Artwork.',
        checkQuestion:
          'Why should a bottom "sticker border" stroke be dragged below the Fill inside the Appearance Panel instead of sitting on top?',
      },
      {
        title: 'Packaging Dielines, Print Prep & Multi-Format Export',
        minutes: 40,
        concept:
          'Delivering professional vector work means producing clean SVG icons for web engineers and flawless CMYK/Pantone files for commercial printers. Mastering dielines, spot-color overprints, bleed, and File > Export for Screens prevents costly print reprints.',
        topics: [
          'Packaging & Dielines',
          'Print PDF & SVG Export',
          'Spot Colors & Overprint',
          'File Packaging & Font/Link Hygiene',
          'Export for Screens (SVG/PNG)',
        ],
        summaryNotes: [
          'Place packaging cut/crease dielines on a dedicated locked top layer using a Spot Color swatch named "Dieline" set to Overprint Stroke.',
          'Extend background artwork 3mm past the trim edge into the Bleed box so white paper slivers never appear after die-cutting.',
          'Use Window > Links to verify all raster photos are 300 PPI in CMYK and either embedded or bundled via File > Package.',
          'For web/app icons, use File > Export > Export for Screens -> SVG with Decimal = 2, Responsive unchecked (to preserve explicit width/height), and clean layer IDs.',
        ],
        exampleSnippet: `Print-Ready PDF/X-4 Export Checklist:
[x] Document Color Mode = CMYK | Raster Effects = High (300 ppi)
[x] Bleed set to 3mm on all sides, background artwork extended to bleed line
[x] Dieline on separate layer as Spot Color + Overprint Stroke ON
[x] No stray empty text boxes or hidden unused layers
[x] Save editable .AI master + press-ready PDF (Marks & Bleeds > Use Document Bleed)`,
        commonMistake:
          'Leaving a packaging dieline in CMYK black without Overprint turned on, causing the printer to knock out a white gap or physically print the cut guide onto the box artwork.',
        practiceTask:
          'Set up a two-artboard deliverable: a print-ready business card or product sleeve with 3mm bleed and Spot Dieline layer exported as PDF/X-4, plus a clean SVG icon set via Export for Screens.',
        checkQuestion:
          'Why must a Spot-Color Dieline stroke be set to "Overprint Stroke" in the Attributes panel before exporting a packaging PDF?',
      },
    ],
  },

  canva: {
    overview:
      'Turn Canva into a fast, brand-consistent content engine for social campaigns, pitch decks, print flyers, and short-form video reels. Learn disciplined typography, reusable Brand Kits, template systems, and rapid multi-channel resizing.',
    keyTopics: [
      'Layout Hierarchy & Alignment',
      'Brand Kits & Style Consistency',
      'Template Systems & Locking',
      'Social Formats & Safe Zones',
      'Carousel & Presentation Design',
      'Photo Framing & Background Remover',
      'Quick Video Edits & Beat Sync',
      'Bulk Create & Content Batching',
      'Print Bleed & CMYK Exports',
      'Team Collaboration & Approvals',
    ],
    summarySheet: [
      'Follow the 3-second rule on social graphics: 1 clear focal visual, 1 punchy headline (<= 7 words), and 1 obvious next step or CTA.',
      'Limit every design to 2 fonts (1 display/heading + 1 readable body) and the 60-30-10 color rule (60% neutral base, 30% secondary, 10% accent).',
      'Always enable Rulers & Guides (Shift+R) and Margins before placing elements; press R for Rectangle, T for Text, L for Line to work 3x faster.',
      'Build Master Templates with Position/Style Locking so teammates can swap photos and headlines without breaking brand spacing.',
      'Keep Reels/Shorts text inside the central safe zone—leave the bottom 25% and right 15% clear of platform UI buttons and captions.',
    ],
    modules: [
      {
        title: 'Visual Hierarchy, Grids & Speed Shortcuts',
        minutes: 25,
        concept:
          'What separates polished Canva graphics from amateur templates is disciplined hierarchy, generous whitespace, and crisp alignment. Using grids, margins, and keyboard shortcuts lets you build clean layouts in minutes instead of dragging boxes aimlessly.',
        topics: [
          'Layout Hierarchy & Alignment',
          'Typography Pairing & Contrast',
          'Margins, Grids & Snap Guides',
          'Canva Speed Shortcuts',
        ],
        summaryNotes: [
          'Turn on File > Settings > Show margins & Show print bleed/rulers (Shift+R) on every project.',
          'Create visual contrast through scale (headline at least 2x–2.5x body text size) rather than cluttering with 5 fonts or drop shadows.',
          'Use Position > Tidy Up to evenly distribute cards, icons, or bullet rows in one click.',
          'Memorize core shortcuts: T (text), R (rectangle), C (circle), L (line), Alt/Option+Drag (duplicate), Ctrl/Cmd+G (group).',
        ],
        exampleSnippet: `60-30-10 Brand Layout Formula (1080x1350 Post):
- 60% Clean background (#F8FAFC neutral canvas)
- 30% Content card / secondary container (#0F172A navy)
- 10% High-contrast CTA badge / highlight (#F97316 orange)
- Safe margin: 80px padding on all four edges`,
        commonMistake:
          'Filling every corner with stickers, gradients, and centered paragraphs in 4 different script fonts. Leave at least 30% open whitespace and left-align multi-line body text for instant scannability.',
        practiceTask:
          'Redesign a cluttered event flyer into a crisp 1080x1350 poster using a 2-font pairing, 80px outer margins, 60-30-10 color balance, and Position > Tidy Up.',
        checkQuestion:
          'Why does left-aligned body copy read faster on flyers and carousels than center-aligned paragraphs?',
      },
      {
        title: 'Brand Kits & Scalable Template Systems',
        minutes: 30,
        concept:
          'In agencies and growing startups, speed comes from repeatable systems, not designing from scratch every morning. Setting up a Canva Brand Kit with locked master templates ensures every team member produces on-brand collateral effortlessly.',
        topics: [
          'Brand Kits & Style Consistency',
          'Template Systems & Locking',
          'Brand Fonts & Color Palettes',
          'Team Collaboration & Approvals',
        ],
        summaryNotes: [
          'Configure Brand Kit first: upload primary/dark/light logo variations (SVG/transparent PNG), exact hex codes, and Heading/Subheading/Body font styles.',
          'Use "Lock position" for logos, footers, and background shapes so non-designers can edit only headline text and photo frames.',
          'Apply Styles > Brand Kit Shuffle to re-skin any Canva starter template into your brand colors and fonts in two clicks.',
          'Name shared template folders by channel and purpose (e.g., "01_IG_Carousel_Quotes", "02_LinkedIn_Case_Study").',
        ],
        exampleSnippet: `Brand Kit Checklist for a Business:
1. Logos: Full horizontal, Square icon mark, White monochrome PNG/SVG
2. Colors: Primary, Accent, Dark Text (#111827), Light Surface (#F9FAFB)
3. Typography: H1 (700 Bold), H2 (600 SemiBold), Body (400 Regular)
4. Reusable Elements: Custom Frame badges, CTA button group, Handle footer`,
        commonMistake:
          'Sharing a live master design link directly so teammates overwrite the original file. Share as a "Template link" or lock structural layers and instruct teammates to "Use template for new design".',
        practiceTask:
          'Build a reusable 3-template Brand Kit set (Quote Card, Product Spotlight, Testimonial) with locked footer/logo layers and verified text contrast.',
        checkQuestion:
          'What is the difference between "Lock position only" and "Lock completely" when preparing templates for marketing teammates?',
      },
      {
        title: 'Social Media Formats, Carousels & Safe Zones',
        minutes: 30,
        concept:
          'Each social platform crops previews, overlays UI icons, and favors specific aspect ratios. Designing natively for 4:5 feeds, seamless swipe carousels, and 9:16 vertical safe zones dramatically boosts read-through and saves.',
        topics: [
          'Social Formats & Safe Zones',
          'Carousel & Presentation Design',
          'Photo Framing & Background Remover',
          'Magic Switch / Resizing',
        ],
        summaryNotes: [
          'Prefer 1080x1350 (4:5 portrait) over 1080x1080 for Instagram/LinkedIn feeds—it captures 25% more vertical screen real estate.',
          'In 5–8 slide Carousels, treat Slide 1 as a high-contrast billboard hook and add visual continuity (arrows, split graphics, page numbers 1/6) across slides.',
          'Use Photo Frames + Background Remover + subtle Drop Shadow/Outline to create clean product cutouts and speaker portraits.',
          'After using Magic Switch/Resize (e.g., 16:9 slide -> 9:16 story), always audit text size and safe zones manually.',
        ],
        exampleSnippet: `Platform Dimensions & Safe Zone Cheat Sheet:
- IG / LinkedIn Portrait Post: 1080 x 1350 px (4:5)
- Carousel (Swipeable): 1080 x 1350 px x 6 slides (export PDF for LinkedIn, PNGs for IG)
- Reels / Shorts / Stories: 1080 x 1920 px (9:16) — keep text inside center 900x1200 px
- YouTube Thumbnail: 1280 x 720 px (16:9) — max 3–4 words at 90pt+`,
        commonMistake:
          'Placing headlines or subtitles near the bottom or right edge of a 1080x1920 Reel/Story, where Instagram/YouTube overlays the caption, like, and share icons.',
        practiceTask:
          'Design a 5-slide LinkedIn/Instagram educational carousel (1080x1350) with a hook cover, step-by-step visuals, and CTA final slide, plus a 1080x1920 Story adaptation respecting safe zones.',
        checkQuestion:
          'Why should you export a LinkedIn carousel as a PDF Standard file instead of uploading 6 separate PNG images?',
      },
      {
        title: 'Quick Video Edits, Audio Sync & Motion Graphics',
        minutes: 30,
        concept:
          'Short-form video outperforms static posts, and Canva’s timeline editor handles talking-head clips, B-roll overlays, captions, and animated text smoothly without heavy software. Pacing cuts every 2–3 seconds and syncing transitions to music keeps viewer retention high.',
        topics: [
          'Quick Video Edits & Beat Sync',
          'Timeline Trimming & Transitions',
          'Auto-Captions & Kinetic Text',
          'Animated Presentations & GIFs',
        ],
        summaryNotes: [
          'Switch to Timeline view at the bottom to trim dead pauses ("um", breathing gaps) so the first 2 seconds hook immediately.',
          'Use Beat Sync (or waveform peaks) to time scene transitions on musical beats.',
          'Add bold, high-contrast captions in the upper-middle safe zone—over 60% of mobile viewers watch initially on mute.',
          'Keep text animations subtle (Rise, Wipe, Typewriter at low speed) rather than bouncy spin effects that look dated.',
        ],
        exampleSnippet: `15-Second Promo Reel Structure:
0:00–0:03 | Hook Scene: Big bold problem statement + fast cut/B-roll
0:03–0:10 | Value Scenes (2s each): 3 product benefits with captions + voiceover
0:10–0:15 | Proof & CTA: Testimonial badge + "Link in bio / DM DEMO" end card`,
        commonMistake:
          'Leaving 6-second static slides inside a Reel or placing background music at 100% volume over voiceover. Keep background audio around 10%–18% volume under spoken audio.',
        practiceTask:
          'Assemble a 15-second 1080x1920 product promo video with 4 trimmed clips, Match & Move or Dissolve transitions synced to music, lowered background track volume, and readable safe-zone captions.',
        checkQuestion:
          'How should you balance voiceover volume versus background music volume in a social promo video?',
      },
      {
        title: 'Bulk Create, Print Exports & Campaign Delivery',
        minutes: 30,
        concept:
          'When a client needs 20 quote posts, event badges, or a print-ready brochure, manual copy-pasting wastes hours and introduces typos. Pairing Canva’s Bulk Create CSV workflow with proper Print PDF settings delivers agency-grade volume and accuracy.',
        topics: [
          'Bulk Create & Content Batching',
          'Print Bleed & CMYK Exports',
          'Presentation Decks & Charts',
          'Asset Organization & QA',
        ],
        summaryNotes: [
          'Use Apps > Bulk Create (upload CSV or enter table data) and Connect Data to text/image fields to generate 20+ personalized posts or certificates in one batch.',
          'For Print Flyers/Business Cards: File > Settings > Show print bleed, extend background edge-to-edge, and download as PDF Print > CMYK + Crop marks and bleed.',
          'For Slide Decks: keep max 1 key idea per slide, <= 25 words, and use native Charts/Tables for clean data.',
          'Always run a final QA check on exported files for spelling, QR code scannability, and clipping before publishing.',
        ],
        exampleSnippet: `Canva Export Format Selector:
- Web / Social Image -> PNG (sharp text) or JPG (heavy photos)
- Transparent Logo / Sticker -> PNG with Transparent Background (2x–3x size)
- Email Attachment / LinkedIn Carousel -> PDF Standard
- Commercial Printer -> PDF Print (CMYK, Flatten PDF if transparency issues, Crop marks + Bleed ON)`,
        commonMistake:
          'Exporting a flyer as "PDF Standard" (RGB, no bleed) and sending it to a commercial offset printer, causing white borders after cutting and dull shifted colors.',
        practiceTask:
          'Create a 5-row CSV of workshop sessions or product promos, use Bulk Create to generate 5 matching social cards, and export one print-ready brochure page with CMYK + Crop Marks and Bleed.',
        checkQuestion:
          'When exporting a logo or flyer from Canva, when should you choose PNG vs PDF Standard vs PDF Print (CMYK)?',
      },
    ],
  },

  marketing: {
    overview:
      'Build end-to-end digital marketing competence—from customer research, positioning, and full-funnel campaign planning to SEO, paid acquisition, and ROI analytics. Learn how modern growth teams turn attention into measurable revenue.',
    keyTopics: [
      'ICP & Positioning',
      'Full-Funnel Campaign Planning',
      'SEO & Search Intent',
      'Content & Copywriting (AIDA/PAS)',
      'Paid Ads (Meta & Google)',
      'Landing Page CRO',
      'Email & Lifecycle Retention',
      'GA4 & UTM Tracking',
      'CAC, LTV & ROAS Metrics',
      'A/B Testing & Experimentation',
    ],
    summarySheet: [
      'Never run ads or write copy before defining the ICP (Ideal Customer Profile), core pain point, and Value Proposition ("For [who], who [pain], [product] delivers [outcome]").',
      'Full-funnel metrics rule: Top of Funnel measures CPM/CTR/Reach; Middle measures CPL/Landing CVR; Bottom measures CAC, ROAS, and LTV:CAC (target >= 3:1).',
      'SEO wins on Search Intent (Informational vs Commercial vs Transactional) + topical authority, not keyword stuffing.',
      'Tag every campaign link with consistent lowercase UTMs (utm_source, utm_medium, utm_campaign, utm_content) or attribution breaks in GA4.',
      'In paid ads, creative is 70% of performance: test 3 distinct hooks/angles against 1 audience before tweaking bids or micro-targeting.',
    ],
    modules: [
      {
        title: 'Audience Research, Positioning & Campaign Planning',
        minutes: 45,
        concept:
          'Great campaigns start with deep customer clarity, not channels. Mapping your Ideal Customer Profile (ICP), their Jobs-to-be-Done, and a structured TOFU/MOFU/BOFU funnel ensures your budget targets buyers at the right stage of awareness.',
        topics: [
          'ICP & Positioning',
          'Full-Funnel Campaign Planning',
          'Jobs-to-be-Done & Awareness Stages',
          'Channel Selection Matrix',
        ],
        summaryNotes: [
          'Define ICP with concrete triggers: role/demographic, urgent pain, existing workaround, and buying objections.',
          'Map messaging to funnel stage: TOFU (Problem awareness/education), MOFU (Comparison/case studies/webinars), BOFU (Demos/offers/guarantees).',
          'Choose 1–2 primary channels aligned with buyer intent: Search/SEO captures existing demand; Meta/YouTube/LinkedIn creates new demand.',
          'Write a 1-page Campaign Brief locking Objective, KPI target, Offer, Audience, Budget split, and Timeline before creative production.',
        ],
        exampleSnippet: `1-Page Campaign Brief Template:
- Goal & KPI: Generate 120 qualified demo leads in 30 days at CPL <= ₹450
- ICP: Operations Managers at 20–100 person D2C brands in Tier-1/2 India
- Core Angle: "Cut WhatsApp order support time by 60% in 7 days"
- Funnel: Meta Reels (TOFU) -> Free ROI Calculator (MOFU) -> Retargeting Demo Ad (BOFU)`,
        commonMistake:
          'Showing a hard "Buy Now / Book Demo" ad to cold audiences who do not yet recognize their problem, driving sky-high CPA. Match cold traffic to value-first hooks or low-friction lead magnets, and retarget warm engagers with direct offers.',
        practiceTask:
          'Write a 1-page launch brief for an online upskilling cohort or SaaS tool defining ICP, positioning statement, 3-stage funnel offers, and target CPL.',
        checkQuestion:
          'What is the difference between capturing existing demand (e.g., Google Search) and generating new demand (e.g., Meta/LinkedIn feeds), and how should the creative differ?',
      },
      {
        title: 'SEO Foundations, Search Intent & Conversion Copywriting',
        minutes: 45,
        concept:
          'Organic content compounds over time when each page answers a clear search intent and moves the reader toward action. Pairing keyword research and on-page SEO with proven copywriting frameworks like PAS and AIDA turns readers into leads.',
        topics: [
          'SEO & Search Intent',
          'Content & Copywriting (AIDA/PAS)',
          'On-Page SEO Checklist',
          'Topic Clusters & Internal Linking',
        ],
        summaryNotes: [
          'Classify every keyword by intent before writing: Informational ("how to calculate GST"), Commercial ("best accounting software India"), Transactional ("buy Tally license").',
          'On-Page essentials: 1 clear H1 with primary keyword, scannable H2/H3s, descriptive URL slug, compelling Title Tag (<60 chars), and Meta Description (<155 chars).',
          'Copywriting PAS framework: Problem (name the frustration) -> Agitate (cost of inaction) -> Solve (your product/proof).',
          'Build hub-and-spoke Topic Clusters where supporting blogs internally link to a high-converting commercial pillar page.',
        ],
        exampleSnippet: `PAS Copy Template (Landing Hero):
- Problem: "Still chasing unpaid invoices across 6 Excel sheets every Friday?"
- Agitate: "Late follow-ups stall cash flow and cost small teams 5+ hours a week."
- Solve: "Auto-send GST-ready invoices and UPI payment reminders in 1 click. Start free ->"`,
        commonMistake:
          'Targeting high-volume head terms like "marketing" where giant domains dominate, instead of long-tail commercial intent terms like "WhatsApp marketing tool for clinics" that convert 5x better.',
        practiceTask:
          'Map 6 keywords across Informational, Commercial, and Transactional intent for a chosen product, and draft an SEO Title, Meta Description, and PAS hero section for the commercial page.',
        checkQuestion:
          'Why can a blog post rank #1 on Google for an informational query yet produce almost zero product signups?',
      },
      {
        title: 'Paid Acquisition (Google Search & Meta Ads)',
        minutes: 50,
        concept:
          'Paid ads buy speed and controlled testing, but poorly structured campaigns burn budget quickly. Understanding auction mechanics, ad-to-landing-page scent, creative hooks, and bid strategies lets you scale profitable campaigns predictably.',
        topics: [
          'Paid Ads (Meta & Google)',
          'Ad Creative Hooks & Formats',
          'Keyword Match Types & Negatives',
          'Retargeting & Frequency Caps',
          'Creative Testing Matrix',
        ],
        summaryNotes: [
          'In Google Search, organize tightly themed Ad Groups (Exact & Phrase match) and update Negative Keywords weekly to block irrelevant clicks.',
          'In Meta Ads, test 3–5 distinct visual hooks (UGC testimonial, problem demo, comparison chart, founder story) because creative does the targeting.',
          'Hold 3-second thumb-stop rate (Hook Rate = 3s plays / Impressions >= 30%) and Click-Through Rate (CTR >= 1.2%+) as early creative diagnostics.',
          'Maintain strict "Message Match": the promise and visual style in the ad must mirror the landing page headline immediately.',
        ],
        exampleSnippet: `Paid Creative Testing Formula (3 x 2 Grid):
- Hooks (First 3s / Headline):
  1. Contrarian ("Stop boosting posts—do this instead")
  2. Specific Outcome ("How we dropped CAC by 38% in 14 days")
  3. Pain Callout ("Tired of leads ghosting after booking?")
- Body Formats: Demo screencast vs Static comparison card`,
        commonMistake:
          'Changing budgets or pausing Meta/Google ad sets every 12 hours during the Learning Phase, resetting algorithm optimization before 50 conversion events accumulate.',
        practiceTask:
          'Design a ₹15,000/month split test plan across Google Search (with 5 negative keywords) and Meta Ads (3 distinct ad hooks + 1 retargeting offer).',
        checkQuestion:
          'If a Meta ad has a strong 3-second Hook Rate (38%) and high CTR (2.4%) but near-zero purchases, where is the bottleneck most likely located?',
      },
      {
        title: 'Landing Page CRO & Lifecycle Email/WhatsApp Retention',
        minutes: 40,
        concept:
          'Acquiring traffic is expensive; converting and retaining it multiplies profit without raising ad spend. Applying Conversion Rate Optimization (CRO) above the fold alongside automated onboarding and win-back flows captures revenue you already paid to attract.',
        topics: [
          'Landing Page CRO',
          'Email & Lifecycle Retention',
          'Social Proof & Objection Busting',
          'Lead Magnets & Drip Sequences',
        ],
        summaryNotes: [
          'Above-the-fold CRO checklist: clear value prop headline, subhead explaining how it works, single contrasting CTA button, and 1 trust signal (ratings/logos).',
          'Remove navigation distractions on dedicated paid-ad landing pages to lift conversion rates.',
          'Build 3 core lifecycle flows: Welcome/Activation (Days 0–7), Abandoned Cart/Form Recovery (1h, 24h, 72h), and Win-back.',
          'Place FAQs right near the pricing/signup CTA to resolve top buyer objections (refunds, setup time, support) at the moment of hesitation.',
        ],
        exampleSnippet: `3-Email Onboarding Drip Sequence:
- Day 0 (Immediate): Deliver promise + 1 quick 2-minute win action
- Day 2: Case study / customer proof showing real outcome
- Day 5: Overcome #1 objection + limited-time onboarding call / CTA`,
        commonMistake:
          'Asking for 9 form fields (Company size, GST, phone, address) on a cold top-of-funnel download page. Ask only for Name + Email/WhatsApp initially and enrich details later.',
        practiceTask:
          'Audit a product landing page for above-the-fold clarity and friction, then write a 3-message Welcome/Recovery sequence (Email or WhatsApp) aimed at lifting activation.',
        checkQuestion:
          'Why does removing the top navigation bar on a paid-traffic landing page typically increase conversion rate?',
      },
      {
        title: 'Marketing Analytics, Unit Economics & Experimentation',
        minutes: 45,
        concept:
          'Marketers earn strategic influence when they speak the language of unit economics rather than vanity likes. Mastering UTM attribution, GA4 funnel drop-off analysis, CAC/LTV math, and disciplined A/B testing turns marketing into a predictable growth system.',
        topics: [
          'GA4 & UTM Tracking',
          'CAC, LTV & ROAS Metrics',
          'A/B Testing & Experimentation',
          'Weekly Growth Reporting',
        ],
        summaryNotes: [
          'Core formulas: CTR = Clicks/Impressions; CVR = Conversions/Clicks; CAC = Total Acquisition Spend / New Customers; ROAS = Revenue / Ad Spend.',
          'Healthy SaaS/D2C benchmark: LTV : CAC >= 3:1 and CAC Payback Period ideally under 6–12 months.',
          'Always enforce clean UTM naming (e.g., utm_source=meta&utm_medium=paid_social&utm_campaign=diwali_launch&utm_content=hook_a).',
          'Run A/B tests on 1 variable at a time with sufficient sample size (don’t call a winner after 15 clicks).',
        ],
        exampleSnippet: `Marketing Funnel Math Example:
- Ad Spend: ₹50,000 | CPC: ₹25 -> 2,000 Clicks
- Landing Page CVR: 5% -> 100 Leads (CPL = ₹500)
- Sales Close Rate: 20% -> 20 Customers (CAC = ₹2,500)
- Average Order / LTV: ₹9,000 -> ROAS = 3.6x | LTV:CAC = 3.6:1`,
        commonMistake:
          'Optimizing strictly for the lowest Cost Per Lead (CPL) without tracking lead-to-customer close rate—often resulting in cheap, unqualified leads that waste the sales team’s time.',
        practiceTask:
          'Given a simulated campaign dataset (Spend ₹40,000, 1,600 clicks, 64 leads, 8 closed deals at ₹12,000 each), calculate CPC, CVR, CPL, CAC, ROAS, and diagnose which funnel stage to optimize first.',
        checkQuestion:
          'Channel A gives ₹200 CPL with a 5% close rate, while Channel B gives ₹500 CPL with a 25% close rate. Which channel has the lower CAC?',
      },
    ],
  },

  sales: {
    overview:
      'Master consultative selling from cold prospecting and structured discovery to handling tough objections, maintaining clean CRM pipelines, and closing win-win negotiations. Build repeatable habits that consistently hit quota across B2B and high-ticket B2C roles.',
    keyTopics: [
      'ICP & Prospecting Cadence',
      'Cold Outreach & Call Openers',
      'Lead Qualification (BANT/MEDDIC)',
      'Discovery & SPIN Questioning',
      'Value Pitch & Demo Framing',
      'Objection Handling (LAER)',
      'CRM & Pipeline Hygiene',
      'Forecasting & Follow-up Discipline',
      'Pricing & Negotiation Tactics',
      'Closing & Handover to Success',
    ],
    summarySheet: [
      'People buy to solve an urgent pain or capture a measurable gain—listen 70% of the time in discovery before pitching features.',
      'Qualify early using BANT (Budget, Authority, Need, Timeline) or MEDDIC so you invest hours in real deals, not polite "maybes".',
      'Handle objections with LAER: Listen fully -> Acknowledge/Empathize -> Explore the real root concern -> Respond with proof/trade-off.',
      'Never end a sales call without BAMFAM (Book A Meeting From A Meeting): lock the exact next calendar step and decision owner.',
      'CRM rule: "If it’s not in the CRM, it didn’t happen"—log next step dates on 100% of active opportunities; avoid "Zombie Deals".',
      'In negotiation, never give a discount for free—always trade ("If we sign by Friday / commit to annual billing, I can include...").',
    ],
    modules: [
      {
        title: 'Prospecting Systems & Multi-Channel Cold Outreach',
        minutes: 35,
        concept:
          'Consistent pipeline comes from daily outbound discipline, not waiting for inbound luck. Combining trigger-based prospect research with short, personalized email, LinkedIn, and cold-call openers earns replies without sounding spammy.',
        topics: [
          'ICP & Prospecting Cadence',
          'Cold Outreach & Call Openers',
          'Trigger Events & Personalization',
          'Pattern-Interrupt Cold Calling',
        ],
        summaryNotes: [
          'Time-block 60–90 minutes every morning for pure prospecting before reactive inbox work takes over.',
          'Cold email rule (<100 words): Observation/Trigger -> Relevant Problem -> Proof/Peer Result -> Low-friction CTA ("Worth a 10-min chat?").',
          'Use a permission-based cold call opener: "Hi [Name], this is [You] from [Company]. I know I caught you out of the blue—do you have 30 seconds for me to share why I called, and you can tell me if it’s relevant?"',
          'Run a 7–10 touch cadence over 21 days mixing calls, emails, voice notes, and LinkedIn touches; most replies happen after touch 4+.',
        ],
        exampleSnippet: `Cold Outreach Email Template (68 words):
Subject: Onboarding time at [Company]

Hi Priya, noticed you're hiring 4 new BDRs in Bengaluru this month.
Usually when teams scale that fast, call coaching lags and ramp stretches past 90 days.
We helped [Similar Co] cut new-rep ramp from 12 weeks to 5 using automated call scorecards.
Open to a quick 10-min look on Thursday?`,
        commonMistake:
          'Sending a 4-paragraph brochure email listing 12 product features and asking for a "30-minute demo" on touch #1. Lead with the prospect’s context and ask for interest, not calendar time.',
        practiceTask:
          'Pick a target company, identify one real trigger (hiring, new branch, product launch), and write a 3-touch outreach sequence (Cold Email, LinkedIn Note, and 30-second Call Opener).',
        checkQuestion:
          'Why does a permission-based cold call opener outperform launching straight into a rehearsed pitch?',
      },
      {
        title: 'Lead Qualification & Structured Discovery Calls',
        minutes: 40,
        concept:
          'Showing a generic demo to an unqualified prospect wastes everyone’s time. Structured discovery uncovers the business impact of the buyer’s problem, qualifies Budget/Authority/Timeline, and frames your solution around their exact metrics.',
        topics: [
          'Lead Qualification (BANT/MEDDIC)',
          'Discovery & SPIN Questioning',
          'Quantifying Pain & Cost of Inaction',
          'Multi-Threading Decision Makers',
        ],
        summaryNotes: [
          'Use SPIN sequence: Situation (keep brief, research beforehand) -> Problem (what breaks?) -> Implication (what does that cost in ₹ or hours?) -> Need-Payoff (what changes if fixed?).',
          'Check BANT naturally: "Who else weighs in when evaluating tools like this?" and "What happens if this isn’t solved before Q3?"',
          'Quantify pain into rupees, hours, or churn—a ₹50,000/month problem justifies a ₹10,000/month tool easily.',
          'Disqualify politely and early when there is zero urgency or fit so pipeline stays honest.',
        ],
        exampleSnippet: `High-Signal Discovery Questions:
1. "What prompted you to take this call now rather than 6 months ago?"
2. "How are you handling [process] today, and where does it slow the team down?"
3. "Roughly how many hours/leads are lost each month because of that gap?"
4. "Besides yourself, who else needs to sign off before moving forward?"`,
        commonMistake:
          'Jumping straight into screen-sharing Slide 1 after the prospect says "We need better reporting" without asking what decisions the current reports are failing to support.',
        practiceTask:
          'Prepare a 6-question discovery script using SPIN + BANT for a SaaS or training service, including one question that quantifies the financial cost of inaction.',
        checkQuestion:
          'Why is an Implication question ("What does that delay cost you each quarter?") more persuasive than jumping straight to pitching product features?',
      },
      {
        title: 'Value Framing & Objection Handling (LAER)',
        minutes: 40,
        concept:
          'Objections like "It’s too expensive" or "Send me a proposal" are rarely final rejections—they usually signal missing perceived value, hidden risk, or an uninvolved decision maker. Using the LAER framework turns pushback into collaborative problem-solving.',
        topics: [
          'Value Pitch & Demo Framing',
          'Objection Handling (LAER)',
          'Price vs Value Reframes',
          'Handling Ghosting & Stalls',
        ],
        summaryNotes: [
          'In demos, follow "Tell-Show-Tell": tie every feature back to a pain the buyer admitted in discovery ("Because you mentioned X...").',
          'Use LAER: Listen (do not interrupt) -> Acknowledge ("That’s a fair concern") -> Explore ("When you say expensive, compared to what—budget or expected ROI?") -> Respond with proof.',
          'Never email a proposal blindly when asked "Just send me the quote"—say "Happy to; can we take 2 minutes to confirm what needs to be in it so it’s accurate?"',
          'Break price shock into unit economics (cost per rep/day vs revenue gained).',
        ],
        exampleSnippet: `LAER Script — "Your price is 30% higher than Competitor X":
- Acknowledge: "Appreciate you being direct—budget matters."
- Explore: "Are you comparing total annual cost, or did Competitor X quote without onboarding and support?"
- Respond: "Got it. With us, setup and dedicated migration are included—our clients typically save 20 dev hours in month one, which covers the difference. Would a phased rollout help?"`,
        commonMistake:
          'Getting defensive or instantly slashing 20% off the price the moment a buyer mentions cost, which signals your original quote was inflated and leaves margin on the table.',
        practiceTask:
          'Write complete LAER responses for three classic objections: "Too expensive", "We already use a competitor", and "Call me next quarter".',
        checkQuestion:
          'Why should you always Explore ("Can I ask what’s behind that?") before trying to answer an objection?',
      },
      {
        title: 'CRM Discipline, Pipeline Hygiene & Follow-Up',
        minutes: 35,
        concept:
          'Top reps don’t rely on memory; they run an organized CRM pipeline where every deal stage reflects verifiable buyer actions, not wishful thinking. Clean stage definitions and disciplined follow-up prevent revenue leaks and surprise end-of-quarter misses.',
        topics: [
          'CRM & Pipeline Hygiene',
          'Forecasting & Follow-up Discipline',
          'Exit Criteria by Deal Stage',
          'Value-Add Follow-Up Cadence',
        ],
        summaryNotes: [
          'Base CRM stages on buyer commitment (e.g., "Mutual Action Plan agreed", "Security/Procurement started"), never on rep activity ("Sent email").',
          'Every open deal MUST have a dated Next Step task; flag or close-lost deals untouched for 21+ days with no buyer response.',
          'Send a 5-bullet Recap Email within 2 hours of every call: Goals, Agreed Pain, Next Steps, Owners, and Target Dates.',
          'Never send "Just checking in" follow-ups—attach a relevant case study, ROI note, or quick Loom video.',
        ],
        exampleSnippet: `Post-Call Recap Email (BAMFAM):
"Thanks for the great discussion today, Rohan. Quick recap:
- Priority: Cut invoice errors by 50% before April audit
- Open Question: Confirm ERP integration with IT lead (Ankit)
- Next Step: 20-min technical walkthrough on Tue, 14 May at 3:00 PM (calendar invite sent)
Let me know if anything changed before Tuesday."`,
        commonMistake:
          'Keeping 15 "90% likely to close" ghosted deals in the Commit column for months, blinding both the rep and manager to real pipeline gaps.',
        practiceTask:
          'Audit a sample 8-deal pipeline table, assign realistic stages (Commit / Best Case / Pipeline / Close-Lost), and draft a crisp value-add follow-up for a stalled deal.',
        checkQuestion:
          'What makes a CRM deal stage definition objective rather than subjective?',
      },
      {
        title: 'Negotiation, Closing & Customer Handover',
        minutes: 40,
        concept:
          'Closing is the natural conclusion of strong discovery, not a high-pressure trick at the finish line. Mastering Give-Get negotiation trades, Mutual Action Plans, and clean post-sale handovers protects deal margins and sets customers up for long-term retention.',
        topics: [
          'Pricing & Negotiation Tactics',
          'Closing & Handover to Success',
          'Give-Get Concession Matrix',
          'Mutual Action Plans (MAP)',
        ],
        summaryNotes: [
          'Use a Mutual Action Plan working backward from the buyer’s desired Go-Live date so legal/procurement delays surface early.',
          'Golden Rule of Negotiation: Never give a concession unilaterally—always pair a Give with a Get (shorter payment terms, multi-year commit, case study rights, or signature by Friday).',
          'Offer 3-tier packaging (Good / Better / Best) so buyers choose *which* option fits rather than *yes or no*.',
          'Complete a structured Sales-to-Delivery handover note covering promised outcomes, key stakeholders, and known risks.',
        ],
        exampleSnippet: `Give-Get Negotiation Matrix:
- Buyer asks: "Give us 15% off."
- Rep Give: 10% discount OR 1 extra onboarding workshop
- Rep Get (pick 1–2): Annual upfront payment + Signed PO by 28th + Case study quote after 90 days`,
        commonMistake:
          'Over-promising custom features or unrealistic go-live timelines at 5 PM on quarter-end just to get a signature, creating immediate churn and friction for the delivery team.',
        practiceTask:
          'Build a 4-step Mutual Action Plan working backward from a client launch date 30 days out, plus 3 Give-Get trade options for a buyer requesting a 20% discount.',
        checkQuestion:
          'Why is offering a "Give-Get" trade stronger than flatly saying no or immediately discounting?',
      },
    ],
  },

  finance: {
    overview:
      'Learn practical corporate and small-business finance: reading the three financial statements, building clean Excel models, navigating Indian GST and TDS compliance, and evaluating cash flow, margins, and investment ratios for smarter business decisions.',
    keyTopics: [
      'Three Financial Statements',
      'Accrual vs Cash Accounting',
      'Working Capital & Cash Flow',
      'Unit Economics & Break-Even',
      'Excel Financial Modeling',
      'Dynamic Formulas (XLOOKUP/SUMIFS)',
      'GST Input Tax Credit & GSTR',
      'TDS & Statutory Compliance',
      'Financial Ratios & DuPont',
      'NPV, IRR & Budgeting Variance',
    ],
    summarySheet: [
      'Accounting Identity: Assets = Liabilities + Equity; Profit (P&L) does NOT equal Cash (Cash Flow Statement) because of receivables, inventory, and capex.',
      'Working Capital rule: Accounts Receivable and Inventory tie up cash; Accounts Payable preserves cash (Cash Conversion Cycle = DIO + DSO - DPO).',
      'Excel Modeling golden rule: Blue font = hardcoded inputs, Black = same-sheet formulas, Green = cross-sheet links; never hardcode numbers inside formulas.',
      'Indian GST core rule: Output GST minus eligible Input Tax Credit (ITC) = Net GST payable; ITC requires vendor GSTR-1 filing (matched in GSTR-2B) and payment within 180 days.',
      'Evaluate business health across Profitability (Gross/EBITDA margin), Liquidity (Current Ratio >= 1.5), Solvency (Debt/Equity), and Capital Efficiency (ROE/ROCE).',
    ],
    modules: [
      {
        title: 'Financial Statements & Cash Flow Mechanics',
        minutes: 50,
        concept:
          'Every business story is told across three interconnected statements: the Income Statement (P&L), Balance Sheet, and Cash Flow Statement. Understanding how accrual profit differs from actual cash in the bank prevents profitable startups from running out of runway.',
        topics: [
          'Three Financial Statements',
          'Accrual vs Cash Accounting',
          'Working Capital & Cash Flow',
          'EBITDA vs Net Profit vs Free Cash Flow',
        ],
        summaryNotes: [
          'Income Statement (period): Revenue - COGS = Gross Profit; minus OpEx = EBITDA; minus D&A, Interest, Tax = Net Profit.',
          'Balance Sheet (snapshot): Assets (Cash, AR, Inventory, PPE) = Liabilities (AP, Debt) + Shareholders’ Equity.',
          'Cash Flow Statement (3 buckets): Operating (CFO), Investing (CFI - Capex), Financing (CFF - Debt/Equity raised).',
          'Increase in an Asset (e.g., rising Debtors/Inventory) consumes cash; increase in a Liability (Payables) frees cash.',
        ],
        exampleSnippet: `Operating Cash Flow Bridge (Indirect Method):
  Net Profit (PAT)
+ Depreciation & Amortization (non-cash expense)
- Increase in Accounts Receivable (cash not yet collected)
- Increase in Inventory (cash locked in stock)
+ Increase in Accounts Payable (bills not yet paid)
= Cash Flow from Operations (CFO)`,
        commonMistake:
          'Assuming a business with ₹20 lakh Net Profit on its P&L has ₹20 lakh extra cash to spend, forgetting that ₹18 lakh may be stuck in unpaid customer invoices (Receivables) or loan principal repayments.',
        practiceTask:
          'Given opening/closing Balances (AR up ₹3L, Inventory up ₹1L, AP up ₹1.5L, PAT ₹6L, Depreciation ₹1L), compute Operating Cash Flow and explain why it differs from PAT.',
        checkQuestion:
          'If a company buys a ₹10 lakh machine in cash with a 5-year life, how does that single transaction affect the Income Statement, Balance Sheet, and Cash Flow Statement in Year 1?',
      },
      {
        title: 'Unit Economics, Break-Even & Budgeting',
        minutes: 45,
        concept:
          'Before scaling sales, leaders must know whether each unit sold actually generates contribution margin to cover fixed overheads. Calculating break-even volume, contribution margin, and budget-vs-actual variances keeps spending aligned with revenue reality.',
        topics: [
          'Unit Economics & Break-Even',
          'Fixed vs Variable Costs',
          'Contribution Margin & Burn Rate',
          'NPV, IRR & Budgeting Variance',
        ],
        summaryNotes: [
          'Contribution Margin per Unit = Selling Price - Variable Cost per Unit; Break-Even Units = Fixed Costs / Contribution Margin per Unit.',
          'Gross Margin (%) = (Revenue - COGS) / Revenue; always separate variable fulfillment/payment fees from fixed salaries/rent.',
          'Runway (Months) = Cash Balance / Monthly Net Burn (Cash Outflow - Cash Inflow).',
          'Variance Analysis: separate Price Variance from Volume Variance so you know *why* revenue or cost missed budget.',
        ],
        exampleSnippet: `Break-Even Quick Calculation:
- Selling Price: ₹1,200 | Variable Cost (material + shipping + gateway): ₹700
- Contribution Margin = ₹500/unit (41.7%)
- Monthly Fixed Costs (rent + salaries): ₹2,50,000
- Break-Even Volume = 2,50,000 / 500 = 500 units/month (₹6,00,000 revenue)`,
        commonMistake:
          'Including fixed rent or founder salaries in unit COGS—or ignoring variable shipping/returns—which distorts break-even pricing decisions as volume scales.',
        practiceTask:
          'Build a quick unit-economics table for a D2C product or subscription service calculating Gross Margin, Contribution Margin, Break-Even Units, and Cash Runway under Best/Base/Worst scenarios.',
        checkQuestion:
          'Why can cutting prices by 10% on a product with a 30% Contribution Margin require a 50% jump in unit sales just to make the same total contribution?',
      },
      {
        title: 'Excel Financial Modeling & Dynamic Forecasting',
        minutes: 55,
        concept:
          'A clean Excel model turns business assumptions into auditable 3-statement forecasts and scenario tests. Structuring separate Inputs, Calculations, and Outputs tabs with dynamic functions ensures anyone can stress-test revenue or costs without breaking formulas.',
        topics: [
          'Excel Financial Modeling',
          'Dynamic Formulas (XLOOKUP/SUMIFS)',
          '3-Statement Linking & Corkscrews',
          'Sensitivity & Data Tables',
        ],
        summaryNotes: [
          'Color convention: Blue = Input, Black = Formula on same sheet, Green = Link to another tab; keep 1 row = 1 consistent timeline across sheets.',
          'Master core finance formulas: SUMIFS, INDEX/MATCH or XLOOKUP, EOMONTH, IFERROR, NPV, XIRR, and PMT.',
          'Use a Debt/Asset "Corkscrew" schedule: Opening Balance + Additions - Repayments/Depreciation = Closing Balance.',
          'Build a Switch/Scenario cell (1 = Base, 2 = Upside, 3 = Downside) with CHOOSE or INDEX so management can toggle assumptions cleanly.',
        ],
        exampleSnippet: `3-Scenario Revenue Driver Formula (Excel):
=CHOOSE($C$4, Base_Growth, Bull_Growth, Bear_Growth)

Clean Corkscrew Cash/Debt Schedule:
Row 10: Opening Balance   = D13 (prior period closing)
Row 11: + Additions       = Inputs!E15
Row 12: - Repayments      = -MIN(Opening + Additions, Scheduled_Pay)
Row 13: Closing Balance   = SUM(E10:E12)`,
        commonMistake:
          'Typing `=B5*1.12+4500` directly inside a forecast cell ("magic numbers" buried in formulas), making audits impossible. Put `12%` and `4500` in clearly labeled blue assumption cells.',
        practiceTask:
          'Create a 12-month revenue and expense model in Excel with an Inputs block (Blue), Base/Upside/Downside scenario switch using CHOOSE, and SUMIFS quarterly summary.',
        checkQuestion:
          'Why should you use `SUMIFS` and `XLOOKUP` in financial models instead of hardcoded cell additions or fragile `VLOOKUP` column numbers?',
      },
      {
        title: 'Indian GST, Input Tax Credit & TDS Compliance',
        minutes: 45,
        concept:
          'In Indian business operations, cash flow and compliance are tightly linked to GST and TDS accuracy. Understanding Intra-state vs. Inter-state GST, Input Tax Credit (ITC) matching via GSTR-2B, and TDS deduction rules protects working capital from penalties and blocked credits.',
        topics: [
          'GST Input Tax Credit & GSTR',
          'TDS & Statutory Compliance',
          'CGST/SGST vs IGST Rules',
          'Invoice Hygiene & E-Invoicing',
        ],
        summaryNotes: [
          'Same state supply = CGST + SGST (split 50/50); inter-state supply = IGST (full rate).',
          'Net GST Cash Liability = Output Tax Collected - Eligible Input Tax Credit (ITC); utilize IGST credit first before CGST/SGST.',
          'Key monthly returns: GSTR-1 (sales details, usually 11th), GSTR-2B (auto-drafted ITC statement, 14th), GSTR-3B (summary + tax payment, 20th).',
          'TDS (Tax Deducted at Source) under Sec 194C (contractors 1%/2%), 194J (professional fees 10%), 194I (rent) must be deducted before paying vendors and deposited by the 7th of the next month.',
        ],
        exampleSnippet: `Monthly GST & ITC Reconciliation Example:
- Sales (Taxable): ₹10,00,000 @ 18% -> Output GST = ₹1,80,000
- Eligible Purchases on GSTR-2B: ₹6,00,000 @ 18% -> ITC = ₹1,08,000
- Blocked Credit (e.g., personal food/cab under Sec 17(5)): ₹10,000 (Cannot claim)
- Net Cash GST Payable = ₹1,80,000 - ₹1,08,000 = ₹72,000`,
        commonMistake:
          'Claiming Input Tax Credit from purchase invoices in your books without verifying they appear in GSTR-2B, or claiming blocked credits under Section 17(5), triggering GST notices and interest.',
        practiceTask:
          'Reconcile a 5-invoice purchase register against a sample GSTR-2B list (including one missing vendor filing and one Sec 17(5) blocked item) to compute valid ITC and net GST payable, plus TDS on a ₹1,00,000 consultant bill.',
        checkQuestion:
          'What happens to your claimed Input Tax Credit if your vendor issues an invoice to you, collects GST, and fails to file their GSTR-1?',
      },
      {
        title: 'Financial Ratio Analysis, DuPont & Capital Allocation',
        minutes: 45,
        concept:
          'Raw rupee figures rarely tell you whether a ₹50 crore company is healthier than a ₹5 crore one. Financial ratios standardize performance across liquidity, leverage, efficiency, and profitability—culminating in DuPont analysis to pinpoint what actually drives Return on Equity.',
        topics: [
          'Financial Ratios & DuPont',
          'Liquidity & Solvency Checks',
          'Cash Conversion Cycle (CCC)',
          'NPV & IRR Capital Decisions',
        ],
        summaryNotes: [
          'Liquidity: Current Ratio = Current Assets / Current Liabilities; Quick Ratio excludes Inventory to test immediate solvency.',
          'Efficiency: Cash Conversion Cycle = DIO (Inventory days) + DSO (Receivable days) - DPO (Payable days)—shorter or negative is stronger.',
          'DuPont ROE = Net Profit Margin × Asset Turnover × Financial Leverage (Equity Multiplier) — shows if high ROE comes from real margins or risky debt.',
          'Capital budgeting: invest when project IRR > WACC (Hurdle Rate) and NPV > 0.',
        ],
        exampleSnippet: `DuPont ROE Comparison:
- Company A: 12% Net Margin x 1.5 Asset Turn x 1.2 Leverage = 21.6% ROE (High quality)
- Company B:  4% Net Margin x 1.2 Asset Turn x 4.5 Leverage = 21.6% ROE (Debt-heavy risk!)`,
        commonMistake:
          'Praising a high ROE without checking Financial Leverage or Interest Coverage Ratio—excessive debt magnifies ROE in good years and causes bankruptcy when sales dip.',
        practiceTask:
          'Analyze two peer companies using Current Ratio, DSO, Debt-to-Equity, Interest Coverage, and 3-step DuPont ROE to recommend which is the safer credit/investment bet.',
        checkQuestion:
          'How can a retail business like DMart or Amazon achieve a negative Cash Conversion Cycle, and why is that a massive cash advantage?',
      },
    ],
  },

  communication: {
    overview:
      'Master crisp, persuasive workplace communication—from scannable BLUF emails and active stakeholder listening to structured executive presentations and calm client etiquette. Stand out in interviews, promotions, and cross-functional reviews by making your ideas effortless to act on.',
    keyTopics: [
      'BLUF & Pyramid Principle',
      'Business Writing & Scannability',
      'Client Email Etiquette',
      'Active Listening & Paraphrasing',
      'Stakeholder Alignment',
      'Presentation Structure (SCR)',
      'Executive Summaries & Updates',
      'Difficult Async Conversations',
      'Meeting Hygiene & Agendas',
      'Cross-Cultural Tone Calibration',
    ],
    summarySheet: [
      'Use BLUF (Bottom Line Up Front): state your decision, request, or answer in the first 2 lines before giving background.',
      'Pyramid Principle: Lead with the main conclusion -> support with 3 grouped arguments -> back each with data or examples.',
      'Write emails for a busy mobile reader: specific subject line ("[Action Needed by Thu] Budget Sign-off"), short paragraphs, bold deadlines, bulleted options.',
      'In meetings, practice Active Listening: ask open questions, pause 2 seconds before replying, and paraphrase ("So what I’m hearing is...") before pitching.',
      'Never send a problem upward or to a client without 2–3 concrete options and your recommended path.',
    ],
    modules: [
      {
        title: 'BLUF Business Writing & Scannable Emails',
        minutes: 35,
        concept:
          'Most workplace emails fail because the writer narrates their thought process chronologically and buries the ask in paragraph four. Leading with the Bottom Line Up Front (BLUF) and formatting for fast scanning respects your reader’s time and speeds up approvals.',
        topics: [
          'BLUF & Pyramid Principle',
          'Business Writing & Scannability',
          'Subject Line Discipline',
          'Options + Recommendation Framing',
        ],
        summaryNotes: [
          'Subject line formula: [Tag/Urgency] + Topic + Deadline (e.g., "[Decision by Fri 4 PM] Q3 Vendor Selection").',
          'First 2 sentences MUST answer: "Why am I reading this?" and "What do you need from me?"',
          'Keep paragraphs under 3 lines; turn lists of dates, blockers, or options into numbered bullets.',
          'Replace vague asks ("Thoughts?") with clear decision prompts ("Approve Option A or flag changes by 3 PM").',
        ],
        exampleSnippet: `Before vs After (BLUF Rewrite):
BAD: "Hi, we met with vendors all week and compared pricing sheets and features... [15 lines] ...so let me know what you think."
GOOD:
"Subject: [Approval Needed by Thu] Choose Vendor B for Q3 Logistics

TL;DR: Recommend signing Vendor B (₹4.2L/yr) to save 18% and cut delivery SLAs to 48 hrs. Please reply 'Approved' by Thu 5 PM.
- Option A: ₹5.1L/yr, 72-hr SLA
- Option B (Recommended): ₹4.2L/yr, 48-hr SLA, API ready
Next step: Legal review starts Friday once approved."`,
        commonMistake:
          'Writing long "wall-of-text" Slack messages or emails with buried questions at the bottom, forcing busy managers to skim and miss the real deadline.',
        practiceTask:
          'Rewrite a rambling 200-word project delay email into a crisp 90-word BLUF message with a clear subject line, root cause, 2 mitigation options, and a recommended next step.',
        checkQuestion:
          'Why does offering 2 options plus a recommendation get faster manager approval than asking an open-ended "What should we do?"',
      },
      {
        title: 'Active Listening, Clarifying & Stakeholder Alignment',
        minutes: 30,
        concept:
          'Great communicators don’t just talk clearly—they surface hidden expectations before wasted work happens. Active listening combines intentional silence, clarifying questions, and paraphrasing ("playback") so stakeholders feel heard and alignment is verified in real time.',
        topics: [
          'Active Listening & Paraphrasing',
          'Stakeholder Alignment',
          'Open vs Closed Questions',
          'Reading Unspoken Concerns',
        ],
        summaryNotes: [
          'Listen to understand, not to reload your rebuttal—let the speaker finish and pause 2 seconds before responding.',
          'Use the Playback technique: "To make sure I’m aligned: you’re prioritizing launch speed over custom analytics for v1—did I capture that right?"',
          'Switch from defensive "Why did you..." to curious "What led to..." or "Walk me through what success looks like for your team."',
          'Summarize agreed alignment in writing right after verbal conversations.',
        ],
        exampleSnippet: `3-Step Clarifying Playback Script:
1. Reflect: "It sounds like the main worry isn’t the feature itself, it’s the training load before month-end."
2. Verify: "Am I reading that right, or is there another risk?"
3. Confirm Next Step: "If we phase rollout to Region 1 first, would that address the crunch?"`,
        commonMistake:
          'Nodding "Got it" to a vague request like "Make the dashboard more executive-friendly" without asking what exact metrics or decisions the executive needs to make.',
        practiceTask:
          'Pair up (or roleplay in writing) a 5-turn stakeholder requirement call where you uncover a hidden deadline constraint using only open questions and a final Playback summary.',
        checkQuestion:
          'What is the difference between repeating someone’s exact words back like a parrot versus effective paraphrasing?',
      },
      {
        title: 'Presentation Structure & Executive Storytelling',
        minutes: 35,
        concept:
          'Stakeholder presentations are decision tools, not data dumps. Structuring narratives with the Pyramid Principle and Situation-Complication-Resolution (SCR) turns raw spreadsheets into clear arguments that executives remember and approve.',
        topics: [
          'Presentation Structure (SCR)',
          'Executive Summaries & Updates',
          'Action Titles on Slides',
          'Data-to-Insight Translation',
        ],
        summaryNotes: [
          'Use SCR to frame any deck: Situation (shared context) -> Complication (what changed/broke) -> Resolution (what we recommend doing).',
          'Write Action Titles on every slide: instead of "Q2 Sales Data", write "Q2 Enterprise Revenue Grew 24% Driven by Renewals".',
          'Follow the 1-message-per-slide rule with visual evidence (chart, workflow, table) supporting the title.',
          'Place detailed backup tables in an Appendix so you stay within 60% of your slot, leaving 40% for discussion.',
        ],
        exampleSnippet: `SCR 5-Slide Executive Deck Outline:
Slide 1 (Title/Conclusion): Proposal to Automate Support Triage (Saves ₹18L/yr)
Slide 2 (Situation): Ticket volume grew 2.4x; CSAT holds at 88%
Slide 3 (Complication): Wait times jumped from 4h to 19h, risking churn
Slide 4 (Resolution): 2-step AI tagging + template rollout in 4 weeks
Slide 5 (Ask & Timeline): Approve ₹2.5L pilot budget + 1 ops lead by Monday`,
        commonMistake:
          'Building a 25-slide chronological "Here is everything we researched for 3 weeks" deck that loses senior leaders before reaching the actual recommendation on Slide 22.',
        practiceTask:
          'Convert a raw project update (metrics, blockers, next quarter budget) into a 5-slide SCR outline with Action Titles on every slide.',
        checkQuestion:
          'Why is an Action Title ("Churn Spiked 4% in Month 2 After Onboarding Changes") superior to a Topic Title ("Churn Analysis")?',
      },
      {
        title: 'Client Email Etiquette, Pushback & Expectation Setting',
        minutes: 35,
        concept:
          'External client communication requires warmth, precision, and firm boundaries. Knowing how to deliver bad news early, say "no" to scope creep without sounding rude, and write crisp client follow-ups builds long-term trust and protects team morale.',
        topics: [
          'Client Email Etiquette',
          'Difficult Async Conversations',
          'Cross-Cultural Tone Calibration',
          'Managing Scope Creep Gracefully',
        ],
        summaryNotes: [
          'Deliver bad news early with ownership + impact + recovery plan ("Here is what happened, here is the revised date, here is how we prevent repeat").',
          'Handle scope creep with "Yes, and..." trade-offs: "Happy to add Module X—since it’s outside the current sprint, we can either swap it with Y or schedule it for Phase 2 on [date]."',
          'Match formality to the client while keeping tone warm, concise, and free of jargon or passive-aggressive phrases ("As per my last email...").',
          'Reply within your SLA even if you don’t have the full answer yet ("Received—checking with engineering and will update you by 4 PM IST tomorrow").',
        ],
        exampleSnippet: `Scope Creep & Delay Script:
"Hi Meera, thanks for flagging the extra analytics export—it’s a great idea.
To protect Friday’s launch date for the core checkout flow, we have two options:
1. Launch checkout as planned Friday, and ship the analytics export next Wednesday.
2. Include both in one release next Tuesday.
Which works better for your marketing launch?"`,
        commonMistake:
          'Writing defensive phrases like "Actually, we already told you in the contract..." or silently absorbing out-of-scope work until the whole deadline slips.',
        practiceTask:
          'Draft two client emails: (1) acknowledging a 3-day delivery delay caused by a vendor bug, and (2) pushing back gracefully on an unplanned Friday-evening scope addition.',
        checkQuestion:
          'What should you replace passive-aggressive phrasing like "Per my previous email" with when a client misses information you already sent?',
      },
      {
        title: 'Running Effective Meetings & Async Status Cadence',
        minutes: 30,
        concept:
          'Meetings are expensive synchronous bandwidth; bad meetings waste an entire team’s focus hours. Running crisp agendas with explicit decisions, keeping time, and closing with clear DRI (Directly Responsible Individual) action items separates high-performing teams from busy ones.',
        topics: [
          'Meeting Hygiene & Agendas',
          'DRI Action Items & Follow-ups',
          'Async vs Sync Decision Matrix',
          'Facilitating Quiet Voices',
        ],
        summaryNotes: [
          'No agenda, no meeting: share Goal, Pre-read, and Decision required at least 2 hours prior.',
          'Use async updates (Loom/written status) for one-way information sharing; reserve live calls for debate, alignment, or sensitive feedback.',
          'End every meeting 5 minutes early to read back Decisions Made, DRI (1 owner per task, never "team"), and Due Dates.',
          'As facilitator, invite quieter specialists explicitly ("Ananya, from QA’s side, what risk do we miss here?") before closing.',
        ],
        exampleSnippet: `25-Minute Decision Meeting Agenda:
- 00–05m: Confirm goal & recap pre-read facts (no reading slides aloud)
- 05–18m: Debate trade-offs & edge cases (timeboxed)
- 18–22m: Lock decision + surface blockers
- 22–25m: Read back Action Items (What | DRI | Deadline) & close`,
        commonMistake:
          'Assigning action items to "Engineering" or "Marketing" instead of one named individual, resulting in diffusion of responsibility where nothing gets done.',
        practiceTask:
          'Take a recurring 60-minute weekly status meeting and redesign it into an async written template plus a 25-minute decision-only agenda with DRI action tracking.',
        checkQuestion:
          'When is a live synchronous meeting genuinely better than an async Slack/email thread or Loom video?',
      },
    ],
  },

  leadership: {
    overview:
      'Transition from individual contributor to trusted leader by mastering outcome-based delegation, candid SBI/DESC feedback, high-velocity decision-making under uncertainty, and constructive conflict resolution. Build teams that take ownership without micromanagement.',
    keyTopics: [
      'Outcomes vs Micromanagement',
      'Situational Delegation',
      'Trust & Psychological Safety',
      'Feedback Frameworks (SBI)',
      'Difficult Conversations (DESC)',
      'Decision-Making (Type 1 vs Type 2)',
      'RAPID / DACI Decision Ownership',
      'Conflict Resolution & Mediation',
      'Coaching vs Directing',
      'Accountability Without Blame',
    ],
    summarySheet: [
      'Delegate outcomes, guardrails, and success criteria—not step-by-step instructions; keep the right to review checkpoints early.',
      'Deliver feedback fast using SBI (Situation -> Behavior -> Impact) so it addresses observable actions, never character labels.',
      'Separate Type 1 decisions (irreversible, slow & thorough) from Type 2 decisions (two-way doors, delegate and decide at 70% info).',
      'Build psychological safety without lowering standards: high warmth + high accountability creates peak team performance.',
      'In conflict, separate the person from the problem, focus on shared team goals, and align on specific future behaviors.',
    ],
    modules: [
      {
        title: 'Outcome-Based Delegation & Situational Leadership',
        minutes: 45,
        concept:
          'New managers fail either by hoarding work ("It’s faster if I do it myself") or by dumping tasks without context ("sink or swim"). Situational delegation calibrates how much guidance you give based on the teammate’s skill and confidence on that specific task.',
        topics: [
          'Outcomes vs Micromanagement',
          'Situational Delegation',
          'Coaching vs Directing',
          'Guardrails & Checkpoint Cadence',
        ],
        summaryNotes: [
          'Delegation Brief must define 5 things: Outcome ("what done looks like"), Why it matters, Authority level (decide vs propose), Guardrails (budget/deadline), and First Check-in date.',
          'Match style to readiness: High direction for new tasks; Coaching/Questioning for growing talent; Pure outcome autonomy for seniors.',
          'Hold a 20% checkpoint early in the timeline so course corrections are cheap rather than discovering surprises at 95%.',
          'Resist taking back the "monkey"—when a direct report hits a snag, ask "What two approaches have you considered?" before solving it.',
        ],
        exampleSnippet: `5-Part Delegation Brief:
1. Goal: Deliver Q3 customer churn audit by Fri 18th.
2. Why: Determines our Q4 onboarding roadmap.
3. Guardrails: Sample >= 50 churned accounts; don’t email enterprise clients directly without CS lead review.
4. Authority: You choose the categorization tags & chart format.
5. Check-in: Quick 10-min review of your first 10 tagged accounts on Tuesday.`,
        commonMistake:
          'Rewriting a teammate’s work yourself at 10 PM instead of giving specific feedback at an early draft checkpoint—teaching them nothing and burning yourself out.',
        practiceTask:
          'Pick a recurring task you currently own and write a complete 5-Part Delegation Brief including authority level and an early 20% milestone check-in.',
        checkQuestion:
          'Why should a leader schedule an early 20% progress checkpoint when delegating an important new project to a mid-level teammate?',
      },
      {
        title: 'Candid Feedback Conversations (SBI & Radical Candor)',
        minutes: 40,
        concept:
          'Withholding tough feedback to "be nice" creates quiet resentment and surprise performance reviews; harsh criticism without care destroys trust. Pairing Radical Candor (Care Personally + Challenge Directly) with the SBI model makes feedback objective, timely, and actionable.',
        topics: [
          'Feedback Frameworks (SBI)',
          'Trust & Psychological Safety',
          'Positive Recognition Specificity',
          'Feedforward & Coaching Questions',
        ],
        summaryNotes: [
          'SBI Formula: Situation (exact time/meeting) -> Behavior (observable words/actions, zero mind-reading) -> Impact (effect on team, client, or goal).',
          'Give praise publicly and specifically (using SBI too!); deliver corrective feedback privately within 24–48 hours.',
          'Avoid "compliment sandwiches" (praise-criticism-praise)—they confuse the main message and feel manipulative.',
          'Close corrective feedback by asking: "How did you see that moment?" and co-creating the concrete behavior change.',
        ],
        exampleSnippet: `SBI Corrective Feedback Script:
- Situation: "In yesterday’s 3 PM client kickoff..."
- Behavior: "...you interrupted Priya twice while she was explaining the QA timeline and shifted to pricing."
- Impact: "The client looked confused about who owns delivery, and Priya pulled back from the rest of the call."
- Forward Question: "How did you read the room there, and how can we coordinate handoffs before the next call?"`,
        commonMistake:
          'Using vague personality labels like "You need to be more proactive" or "You have an attitude problem" instead of citing specific observable behaviors and their impact.',
        practiceTask:
          'Draft two SBI scripts from real workplace scenarios: one specific praise message for a peer/report, and one constructive corrective feedback conversation.',
        checkQuestion:
          'Why does the SBI framework strictly forbid assuming intent ("You didn’t care about the deadline") in the Behavior step?',
      },
      {
        title: 'High-Velocity Decision-Making Under Uncertainty',
        minutes: 45,
        concept:
          'Leaders are paid to make judgment calls when data is incomplete and options carry trade-offs. Separating reversible two-way-door decisions from irreversible bets and clarifying decision rights (DACI/RAPID) prevents analysis paralysis and silent stalls.',
        topics: [
          'Decision-Making (Type 1 vs Type 2)',
          'RAPID / DACI Decision Ownership',
          'Pre-Mortem Risk Checks',
          'Disagree & Commit',
        ],
        summaryNotes: [
          'Type 1 (One-way door: hard/costly to reverse like pricing architecture or layoffs) -> take time, run a Pre-mortem. Type 2 (Two-way door: reversible like UI copy or pilot rules) -> decide fast at ~70% information.',
          'Use DACI to stop muddled consensus: Driver (pushes process), Approver (one final decider), Contributors (give input), Informed (told outcome).',
          'Run a 10-minute Pre-mortem on big bets: "Imagine it’s 6 months later and this failed—what caused it?"',
          'Model "Disagree and Commit": invite open dissent before the call is made, then align fully behind the final decision.',
        ],
        exampleSnippet: `DACI Decision Log Entry:
- Decision: Switch support widget vendor before festive peak
- Driver: Rohan (Ops Lead) | Approver: Kavita (VP Ops)
- Contributors: Eng Lead, Finance | Informed: All Support Reps
- Pre-Mortem Top Risk: Data migration breaks open ticket history -> Mitigation: Run 48-hr parallel shadow test`,
        commonMistake:
          'Treating every minor Type 2 decision like a board-level Type 1 crisis requiring 4 alignment meetings, or assigning multiple "Approvers" so nobody truly owns the decision.',
        practiceTask:
          'Classify 4 pending work/project choices into Type 1 vs Type 2, assign DACI roles for the Type 1 choice, and write a 3-point Pre-mortem.',
        checkQuestion:
          'In the DACI model, why must there be only ONE Approver even when five departments are Contributors?',
      },
      {
        title: 'Conflict Resolution & Difficult Conversations',
        minutes: 45,
        concept:
          'Unresolved interpersonal or cross-team conflict quietly drains productivity and breeds silos. Leaders step in early as neutral mediators—using DESC and interest-based negotiation to move teammates from entrenched positions back to shared goals.',
        topics: [
          'Difficult Conversations (DESC)',
          'Conflict Resolution & Mediation',
          'Positions vs Underlying Interests',
          'De-escalation & Psychological Safety',
        ],
        summaryNotes: [
          'DESC script for tough talks: Describe facts -> Express concern calmly -> Specify needed change -> Consequences/positive outcome.',
          'Look beneath opposing Positions ("We need 3 more weeks" vs "We must launch Friday") to find shared Interests (avoiding production outages while catching peak sales).',
          'In 3-way mediation, set ground rules upfront: one speaker at a time, speak from "I" statements, focus on future workflow not past blame.',
          'Stay curious and regulated—a leader’s emotional temperature sets the ceiling for the room.',
        ],
        exampleSnippet: `Mediating Eng vs Sales Conflict:
1. Shared Anchor: "Both teams want ₹2Cr Q4 renewals with zero post-launch fire drills."
2. Surface Interests: Sales needs demoable milestone by Nov 10; Eng needs stable API freeze.
3. Resolution: Ship core workflow behind feature flag by Nov 10 for demos; lock full rollout Nov 18.`,
        commonMistake:
          'Taking sides after hearing only the first person’s complaint, or sweeping tension under the rug hoping two teammates will "work it out" on their own.',
        practiceTask:
          'Write a mediation plan and DESC opening statement for a realistic conflict between Product (pushing features) and QA/Ops (protecting stability).',
        checkQuestion:
          'How does distinguishing a teammate’s stated "Position" from their underlying "Interest" unlock compromise?',
      },
      {
        title: 'Accountability Culture, Influence Without Authority & Coaching',
        minutes: 40,
        concept:
          'Real leadership isn’t defined by a manager title—senior ICs and project leads influence peers across functions every day. Combining blameless post-mortems, clear ownership metrics, and coaching questions creates resilient, self-correcting teams.',
        topics: [
          'Accountability Without Blame',
          'Leading Without Authority',
          'Blameless Post-Mortems',
          '1-on-1 Coaching Rhythm',
        ],
        summaryNotes: [
          'Use Blameless Post-Mortems after misses: ask "What system/process allowed this error?" rather than "Who messed up?" while still tracking owner action items.',
          'Lead peers without authority by mapping their incentives ("How does this help your KPI?") and building credibility through reliable follow-through.',
          'Protect 1-on-1 meetings as the report’s agenda (60% blockers/career/feedback, 40% coaching)—never turn 1-on-1s into pure status checklists.',
          'Measure leadership by how well the team performs when you are away for a week.',
        ],
        exampleSnippet: `30-Minute Weekly 1-on-1 Template:
- 00–10m: Energy check & top wins/frustrations (Report leads)
- 10–20m: Key blockers & coaching ("What’s the hardest decision on your plate?")
- 20–25m: Mutual feedback (1 thing to keep, 1 thing to tweak)
- 25–30m: Career growth / skill focus for next 30 days`,
        commonMistake:
          'Canceling 1-on-1s whenever sprints get busy or turning them into status updates—which removes the only space where retention risks and early blockers surface.',
        practiceTask:
          'Design a 30-minute 1-on-1 agenda and a 5-section Blameless Post-Mortem template for a missed client milestone.',
        checkQuestion:
          'How do you hold someone genuinely accountable for a missed commitment inside a "blameless" post-mortem culture?',
      },
    ],
  },

  teamwork: {
    overview:
      'Become the teammate every cross-functional group wants to work with: master collaborative tooling hygiene, clean task handovers, proactive blocker escalation, and generous credit sharing. Turn group dependencies into smooth, predictable execution.',
    keyTopics: [
      'Collaboration Tools Hygiene',
      'Async Documentation & Threads',
      'Clean Task Handovers',
      'Proactive Blocker Escalation',
      'Cross-Team Coordination',
      'Giving Credit & Shared Wins',
      'Working Agreements & SLAs',
      'Constructive Code/Work Reviews',
      'Reliable Commitments',
      'Remote & Hybrid Etiquette',
    ],
    summarySheet: [
      'Signal blockers early ("yellow" before it turns "red"): escalate with context, what you already tried, and when you need unblocking.',
      'Master the clean handover: never toss a raw link over the wall—include Context, What’s Done, What’s Pending, Test/Access Links, and Edge Cases.',
      'Use public project channels instead of secret DMs for work decisions so everyone impacted has shared visibility.',
      'Give credit generously upward and publicly ("Thanks to Riya for catching the edge case"); own mistakes quietly and fix them fast.',
      'Review peers’ work against standards, not ego: critique the artifact ("This copy might confuse first-time users"), never the person.',
    ],
    modules: [
      {
        title: 'Collaboration Tool Hygiene & Public-by-Default Workflows',
        minutes: 30,
        concept:
          'Modern teams collaborate across Slack/Teams, Notion/Docs, and Jira/Linear, where poor tool habits create constant interruptions and lost decisions. Working in public channels, using clean threads, and keeping single-source-of-truth docs keeps everyone aligned asynchronously.',
        topics: [
          'Collaboration Tools Hygiene',
          'Async Documentation & Threads',
          'Remote & Hybrid Etiquette',
          'Notification & Thread Discipline',
        ],
        summaryNotes: [
          'Never message just "Hi" or "Hey, quick question?" and wait—send the full context + question in one clean message ("No-Hello" rule).',
          'Keep project discussions in project channels using Threads, not scattered 1-on-1 DMs that exclude teammates.',
          'Pin or link final decisions in the ticket/Notion doc so Slack scrollback never becomes the database.',
          'Update task statuses (In Progress / In Review / Blocked) daily so teammates don’t have to ping you for status.',
        ],
        exampleSnippet: `High-Signal Async Slack Update:
"Update on #checkout-revamp:
- Done: Form validation & Razorpay webhook tests passing
- Blocker: Need staging API key from @vikram by 4 PM to test refunds
- Next: Once key arrives, will deploy to QA staging tonight"`,
        commonMistake:
          'Making key scope or design changes inside private DMs, leaving QA, PM, or other teammates building against outdated assumptions.',
        practiceTask:
          'Convert a messy 6-message "Hi / Are you there? / Quick doubt" DM exchange into one concise, thread-ready public channel post.',
        checkQuestion:
          'Why does the "No-Hello" async habit save significant focus time across a remote or hybrid team?',
      },
      {
        title: 'Clean Task Handovers & Shift/Role Continuity',
        minutes: 30,
        concept:
          'Most defects and missed deadlines happen right at the seams—when work moves from Design to Engineering, Engineering to QA, or one teammate going on leave to another. A structured handover checklist eliminates guesswork and preserves momentum.',
        topics: [
          'Clean Task Handovers',
          'Definition of Ready & Done',
          'Leave/Backup Handover Docs',
          'Recording Short Loom Walkthroughs',
        ],
        summaryNotes: [
          'Follow a 5-point Handover Note: Summary/Goal, Current Status, Remaining Tasks, Key Links/Credentials, and Known Risks/Gotchas.',
          'Verify "Definition of Done" before handing off—don’t pass half-tested files hoping the next person catches obvious gaps.',
          'Record a 2-minute screen-share (Loom) for complex workflows; it replaces 20 back-and-forth comments.',
          'Send PTO/leave handover briefs at least 48 hours before logging off, with a warm live walkthrough for critical items.',
        ],
        exampleSnippet: `5-Point Handover Checklist:
1. Context: Landing page v2 for Diwali campaign (Ticket #412)
2. Done: Copy finalized, desktop/mobile Figma approved
3. Pending: Export hero WebP assets + QA Safari mobile spacing
4. Links: [Figma] | [Staging URL] | [Copy Doc]
5. Watch-out: Discount banner copy changes at 6 PM Nov 1`,
        commonMistake:
          'Dropping a bare link saying "Done, over to you!" right before going on leave, forcing the receiving teammate to spend half a day hunting down passwords, edge cases, and approvals.',
        practiceTask:
          'Write a complete 5-point handover note for a task you are currently working on (or a sample campaign/feature) ready for a teammate to pick up cold.',
        checkQuestion:
          'Why should a vacation/PTO handover happen 48 hours before departure rather than 30 minutes before logging off?',
      },
      {
        title: 'Cross-Team Coordination & Working Agreements',
        minutes: 35,
        concept:
          'Teams hit friction when Marketing, Sales, Product, and Operations operate with unspoken assumptions about lead times and priorities. Establishing explicit Working Agreements, clear SLAs, and shared milestones aligns separate departments into one cohesive unit.',
        topics: [
          'Cross-Team Coordination',
          'Working Agreements & SLAs',
          'Managing Shared Dependencies',
          'Pre-Launch Sync Checklists',
        ],
        summaryNotes: [
          'Agree on intake SLAs early (e.g., "Design needs 3 business days notice for campaign assets; urgent requests need PM sign-off").',
          'Map dependencies backward from launch day so downstream teams (QA, Legal, Support) aren’t squeezed at the last minute.',
          'Translate jargon when speaking to other functions—frame technical debt as customer downtime or launch velocity.',
          'Use a shared launch readiness checklist naming one DRI per function.',
        ],
        exampleSnippet: `Cross-Team Dependency Map (Product Launch):
- T-14 days: Product locks spec -> Support begins help-center draft
- T-7 days: Eng code freeze -> QA regression + Marketing captures screenshots
- T-2 days: Legal/Compliance sign-off -> Support team briefed
- T-0: Staged rollout + shared #launch-war-room channel active`,
        commonMistake:
          'Treating downstream teams (QA, Legal, Support, Design) as last-minute "vendors" handed finished work 2 hours before launch instead of involving them early.',
        practiceTask:
          'Map a T-14 to T-0 dependency timeline involving at least 3 teams (e.g., Design, Dev, Marketing/Support) for a feature or campaign launch.',
        checkQuestion:
          'How do explicit cross-team SLAs reduce interpersonal friction during busy quarters?',
      },
      {
        title: 'Proactive Escalation, Reliable Commitments & Peer Reviews',
        minutes: 35,
        concept:
          'Trust within a team is built on predictability: when you say you will deliver, people can plan around it—and when plans slip, you sound the alarm early. Combining honest estimation with constructive peer reviews raises the entire group’s output quality.',
        topics: [
          'Proactive Blocker Escalation',
          'Reliable Commitments',
          'Constructive Code/Work Reviews',
          'Managing Upward & Sideways',
        ],
        summaryNotes: [
          'Flag risks the moment a deadline looks >20% shaky—early bad news is solvable; last-minute surprises erode trust.',
          'Escalation rule: state (1) What is blocked, (2) What you already tried, (3) Impact on timeline, (4) Specific help needed.',
          'In peer reviews (docs, designs, code), distinguish Must-Fix blockers from optional Nitpicks ("Nit: consider shorter CTA").',
          'Respond to review requests within agreed team windows so teammates aren’t stalled waiting for your sign-off.',
        ],
        exampleSnippet: `Early Blocker Escalation Template:
"Heads-up @coordinator: The payment report export is at risk for Friday.
- Tried: Checked API docs and tested sandbox retries; webhook still times out >500 rows.
- Impact: Could push Finance UAT from Fri to Mon.
- Need: 15 mins with @backend-lead today to check batch limits, or OK to ship 500-row cap first?"`,
        commonMistake:
          'Staying silent for 3 days hoping you’ll magically fix a blocker on your own, then announcing at the deadline meeting that the task isn’t ready.',
        practiceTask:
          'Write an early escalation message for a realistic dependency blocker, plus 3 constructive peer-review comments (1 blocker, 1 question, 1 positive note) on a teammate’s draft.',
        checkQuestion:
          'Why should an escalation message always list what you have already tried before asking for help?',
      },
      {
        title: 'Giving Credit, Team Norms & Psychological Safety',
        minutes: 30,
        concept:
          'High-performing teams don’t hoard spotlight or point fingers—they actively amplify quiet contributors and create safety to admit errors fast. Practicing public recognition and inclusive meeting habits builds the loyalty and momentum that sustain tough projects.',
        topics: [
          'Giving Credit & Shared Wins',
          'Inclusive Team Participation',
          'Team Retrospectives',
          'Supporting Onboarding Teammates',
        ],
        summaryNotes: [
          'Amplify credit by name in demos and leadership threads ("The latency drop happened thanks to Meera’s query fix and Arjun’s load test").',
          'In group meetings, amplify quieter voices when someone talks over them ("Hold on, I want to hear Sneha finish her point").',
          'Run lightweight Start / Stop / Continue team retrospectives every 2–4 weeks to fix small annoyances early.',
          'Share your own mistakes openly ("I missed testing mobile Safari—fixing it now") to normalize fast honesty.',
        ],
        exampleSnippet: `30-Second Team Retro Format:
- Keep / Celebrate: What worked smoothly this sprint?
- Stop / Fix: What slowed us down or felt unclear?
- Start / Experiment: One concrete tweak to try next sprint (with 1 owner)`,
        commonMistake:
          'Saying "I built this" in stakeholder presentations when three teammates helped research, review, and test the deliverable.',
        practiceTask:
          'Write a stakeholder demo shout-out crediting 2–3 teammates specifically for their contributions, and outline a 20-minute Start/Stop/Continue retrospective agenda.',
        checkQuestion:
          'How does giving specific public credit to peers actually strengthen your own credibility with leadership?',
      },
    ],
  },

  'time-management': {
    overview:
      'Take control of your calendar and attention by separating high-leverage work from noisy busywork. Learn ruthless prioritization, protected deep-work blocks, realistic time estimation, and polite ways to push back on overload without hurting relationships.',
    keyTopics: [
      'Eisenhower & Impact/Effort Matrix',
      'MIT (Most Important Tasks)',
      'Time Blocking & Deep Work',
      'Managing Attention & Context Switching',
      'Realistic Estimation & Buffers',
      'Planning Fallacy Mitigation',
      'Saying No & Renegotiating Deadlines',
      'Weekly Review Ritual',
      'Energy & Chronotype Mapping',
      'Inbox & Notification Zero Habits',
    ],
    summarySheet: [
      'Being busy is not being effective: identify your 1–2 MITs (Most Important Tasks) the evening before and protect your peak-energy hours for them.',
      'Eisenhower rule: Urgent-Important (Do first); Important-Not Urgent (Schedule on calendar—this is where career growth lives); Urgent-Not Important (Delegate/Batch); Neither (Delete).',
      'Every context switch (checking Slack/email mid-task) costs 15–23 minutes of focus recovery—batch comms into 2–3 daily windows.',
      'Beat the Planning Fallacy by breaking work into sub-tasks and multiplying initial naive estimates by 1.3x–1.5x for testing, reviews, and interruptions.',
      'To say "no" professionally, say "yes to the priority, no to the simultaneous timeline" ("I can take X on if we move Y to Thursday—which do you prefer?").',
    ],
    modules: [
      {
        title: 'Ruthless Prioritization: Impact vs. Urgency',
        minutes: 30,
        concept:
          'When everything feels urgent, you end up reacting to whoever pings loudest instead of advancing high-impact goals. Using the Eisenhower Matrix and an Impact/Effort lens forces clear trade-offs before your day gets hijacked.',
        topics: [
          'Eisenhower & Impact/Effort Matrix',
          'MIT (Most Important Tasks)',
          '80/20 Leverage Audit',
          'Escaping the Urgency Trap',
        ],
        summaryNotes: [
          'Pick max 3 MITs each day—if you finish only those, the day was a win; stop maintaining endless 25-item daily to-do lists.',
          'Quadrant 2 (Important, Not Urgent—skill building, process automation, strategic planning) gets starved unless explicitly scheduled.',
          'Apply the 80/20 rule weekly: identify the 20% of activities driving 80% of results and trim low-value busywork.',
          'Distinguish *someone else’s* last-minute urgency from true business criticality.',
        ],
        exampleSnippet: `Morning 5-Minute Triage:
- MIT #1 (Deep Work, 90m): Finish client proposal pricing sheet
- MIT #2 (45m): Review Q3 hiring rubric
- Batch Window (30m @ 12:30 PM): Reply to 8 emails + approve expense claims
- Defer / Drop: Optional vendor webinar -> Watch summary notes instead`,
        commonMistake:
          'Starting the morning by clearing easy 2-minute inbox messages ("quick wins") for 2 hours, arriving at noon exhausted with zero progress on the day’s hardest deliverable.',
        practiceTask:
          'List your 10 current pending tasks, sort them into the 4 Eisenhower quadrants, and select your top 2 MITs for tomorrow morning.',
        checkQuestion:
          'Why do Quadrant 2 (Important, Not Urgent) tasks rarely get done if you leave them on a to-do list instead of your calendar?',
      },
      {
        title: 'Time Blocking, Deep Work & Defeating Context Switching',
        minutes: 30,
        concept:
          'Unstructured calendars fill automatically with ad-hoc calls and reactive chats. Time blocking turns abstract intentions into protected calendar appointments—preserving uninterrupted 60–90 minute Deep Work blocks when your cognitive energy is highest.',
        topics: [
          'Time Blocking & Deep Work',
          'Managing Attention & Context Switching',
          'Energy & Chronotype Mapping',
          'Pomodoro vs Flow Blocks',
        ],
        summaryNotes: [
          'Match task difficulty to energy: put creative/analytical Deep Work in your biological peak (often morning) and admin/routine calls in your afternoon dip.',
          'Book recurring 90-minute "Focus Block — Do Not Book" holds on your shared calendar before meetings fill the week.',
          'Pause Slack/Teams notifications and close email tabs during Deep Work; batch messages in two or three 20-minute windows.',
          'Leave 15–20% of your daily calendar unscheduled as a shock absorber for real emergencies.',
        ],
        exampleSnippet: `Sample High-Focus Day Architecture:
- 09:00–10:30: Deep Work Block 1 (MIT #1, notifications snoozed)
- 10:30–11:00: Comms Batch #1 (Slack/Email triage)
- 11:00–12:30: Team Standup & Collaborative Reviews
- 14:00–15:30: Deep Work Block 2 (MIT #2)
- 15:30–17:00: Admin, 1-on-1s, Buffer & Next-Day Plan`,
        commonMistake:
          'Packing 8 hours of back-to-back 30-minute blocks with zero transition buffers, causing one 10-minute overrun to domino-wreck the entire afternoon.',
        practiceTask:
          'Audit your past 3 days of calendar/activity, identify your two biggest context-switching triggers, and build a realistic time-blocked template for next week.',
        checkQuestion:
          'Why does checking a "quick 30-second message" mid-analysis often cost 20 minutes of productivity?',
      },
      {
        title: 'Realistic Estimation & Overcoming the Planning Fallacy',
        minutes: 30,
        concept:
          'Humans chronically underestimate how long tasks take because we estimate the best-case "happy path" and forget review cycles, rework, and setup overhead. Breaking work into small chunks and tracking actual vs. estimated time builds rock-solid deadline credibility.',
        topics: [
          'Realistic Estimation & Buffers',
          'Planning Fallacy Mitigation',
          'Three-Point Estimation (PERT)',
          'Time Logging & Calibration',
        ],
        summaryNotes: [
          'Decompose any task >4 hours into concrete 1–2 hour subtasks before committing to a delivery date.',
          'Use Three-Point Estimation for unfamiliar work: (Optimistic + 4 × Most Likely + Pessimistic) / 6.',
          'Always factor in "hidden work": QA/proofreading, stakeholder feedback loops, file export, and communication.',
          'Track Estimated vs. Actual hours on 5 tasks to discover your personal optimism bias (e.g., if you usually take 1.4x longer, apply a 1.4x multiplier).',
        ],
        exampleSnippet: `PERT Estimate Example ("Build Monthly Report"):
- Optimistic (O): 3 hrs | Most Likely (M): 5 hrs | Pessimistic (P): 10 hrs
- Expected = (3 + 4×5 + 10) / 6 = 33 / 6 = 5.5 hrs (+ 1 hr QA buffer = ~6.5 hrs)
- Quote stakeholder: "Ready in 1 full workday" rather than "Done by lunch."`,
        commonMistake:
          'Quoting coding or drafting time only, forgetting that getting stakeholder data, revisions, and testing easily doubles total elapsed calendar time.',
        practiceTask:
          'Take an upcoming multi-step project, break it into 5 subtasks, calculate a PERT estimate with buffer, and compare it against your initial gut guess.',
        checkQuestion:
          'What is the difference between effort hours (e.g., 4 hours of work) and elapsed calendar days when quoting a deadline to a client?',
      },
      {
        title: 'Saying No Gracefully & Renegotiating Workload',
        minutes: 30,
        concept:
          'Overcommitting doesn’t make you a team player—it guarantees missed deadlines and burned-out sloppy work. High performers protect quality by saying "no" constructively, surfacing trade-offs, and renegotiating priorities with managers or clients.',
        topics: [
          'Saying No & Renegotiating Deadlines',
          'Trade-Off Framing ("Yes, If...")',
          'Managing Scope Creep',
          'Preventing Burnout Early',
        ],
        summaryNotes: [
          'Never give a blunt "I’m too busy"—show your current priority stack and ask the requester to help choose the trade-off.',
          'Use the "Positive No" formula: Acknowledge value -> State clear capacity constraint -> Offer alternative timeline/scope/owner.',
          'Renegotiate BEFORE the deadline breaks, never on the morning it’s due.',
          'When a manager adds a "urgent" task, ask: "Got it—since X and Y are already due Friday, which one should move to Monday so I can deliver this well?"',
        ],
        exampleSnippet: `3 Ready-to-Use Pushback Scripts:
1. Priority Trade-off: "Happy to take on the Q3 deck today. To hit 5 PM, I’ll need to push the vendor audit to tomorrow morning—does that priority order work?"
2. Partial Scope: "I can’t deliver the full 20-page guide by Thursday, but I can ship a crisp 2-page executive summary by Thursday and the rest next week."
3. Polite Decline: "Thanks for thinking of me for this committee—with the launch sprint, I can’t give it real attention until next month."`,
        commonMistake:
          'Saying "Sure, I’ll figure it out" to every ad-hoc request out of guilt, silently working until midnight, and still missing the core deliverable.',
        practiceTask:
          'Write two trade-off negotiation replies: one to your manager assigning an urgent mid-week task, and one to a peer asking for an unscheduled favor during your Deep Work block.',
        checkQuestion:
          'Why is framing pushback as a choice between two priorities ("A now or B now?") far more effective than saying "I don’t have time"?',
      },
      {
        title: 'Weekly Review Ritual & Inbox/System Maintenance',
        minutes: 30,
        concept:
          'Without a regular reset, even the best productivity system decays into scattered sticky notes and forgotten promises. A 25-minute Friday Weekly Review clears mental clutter, closes open loops, and locks next week’s priorities before Monday morning.',
        topics: [
          'Weekly Review Ritual',
          'Inbox & Notification Zero Habits',
          'Single Capture System',
          'Quarterly Capacity Audits',
        ],
        summaryNotes: [
          'Keep ONE trusted capture inbox (Notion, Todoist, or paper notebook)—never leave tasks trapped in 4 apps and your head.',
          'Inbox triage 4 Ds: Delete/Archive, Delegate, Do (<2 min only), Defer to calendar/task list.',
          'Run a 25-minute Weekly Review every Friday afternoon: clear inbox, review next 14 days of calendar, pick next week’s Top 3 outcomes.',
          'Audit recurring meetings once a month—drop or convert status calls that no longer add value.',
        ],
        exampleSnippet: `25-Minute Friday Weekly Review Checklist:
1. Empty captures (5m): Move Slack saves, notes, and email tasks into 1 task list
2. Review wins & misses (5m): What moved the needle? What slipped and why?
3. Look ahead 2 weeks (5m): Spot heavy meeting days or prep deadlines early
4. Lock Next Week (10m): Pick Top 3 outcomes & pre-book 3 Deep Work blocks`,
        commonMistake:
          'Using your email inbox as your to-do list, forcing your brain to re-read and re-decide the same 40 messages every single day.',
        practiceTask:
          'Run a mini Weekly Review right now: clear open browser tabs/notes into one prioritized list, schedule 3 Deep Work blocks for next week, and drop or delegate 2 low-value items.',
        checkQuestion:
          'Why is keeping tasks inside an email inbox mentally exhausting compared to a dedicated task list + 4 Ds triage?',
      },
    ],
  },

  'public-speaking': {
    overview:
      'Learn to command a room—online or on stage—by structuring memorable talks, taming nervous energy, designing clean visual slides, and handling tough Q&A with poise. Essential for job interviews, product demos, client pitches, and leadership visibility.',
    keyTopics: [
      'Audience-First Talk Structure',
      'Hooks & Memorable Openings',
      'Storytelling & Signposting',
      'Stage Presence & Vocal Variety',
      'Managing Speaking Anxiety',
      'Slide Discipline & Visuals',
      'Virtual & Camera Presence',
      'Handling Tough Q&A',
      'Bridging & Thinking on Your Feet',
      'Rehearsal & Timing Control',
    ],
    summarySheet: [
      'Never start with "Hi, today I’m going to talk about..."—open in the first 15 seconds with a surprising stat, bold question, or vivid micro-story.',
      'Audience attention drops fast: structure talks in 3 clear pillars with explicit Signposting ("That covers the problem; next, let’s look at two fixes").',
      'Slides are visual anchors, not teleprompters: 1 idea per slide, large readable text (>=28pt), max 15–20 words, and high-contrast visuals.',
      'Pause > filler words: replacing "um/like" with a 1-second silent breath makes you sound calm, authoritative, and easier to follow.',
      'In Q&A, pause 2 seconds, validate the question, answer directly (<=45 seconds), and bridge honestly if you don’t know ("I’ll verify the exact figure and follow up by 5 PM").',
    ],
    modules: [
      {
        title: 'Talk Architecture, Strong Hooks & Storytelling',
        minutes: 35,
        concept:
          'Audiences rarely remember 12 bullet points, but they remember a sharp core message backed by vivid stories. Structuring your talk around one clear Big Idea, a 15-second Hook, three logical pillars, and a clear Call to Action keeps listeners locked in.',
        topics: [
          'Audience-First Talk Structure',
          'Hooks & Memorable Openings',
          'Storytelling & Signposting',
          'Closing with Impact',
        ],
        summaryNotes: [
          'Define your "Throughline" in 1 sentence before opening slides: "After this 10-min talk, the audience should believe/do [X]."',
          'Strong Hook options: (1) Contrarian truth, (2) 20-second customer story, (3) Unexpected metric, (4) Direct "raise your hand / imagine" prompt.',
          'Use Rule of Three for the body (3 reasons, 3 steps, or Past-Present-Future) with clear verbal signposts between sections.',
          'End with a strong closing line tied back to your opening hook—never trail off with "Yeah, so that’s pretty much it, any questions?"',
        ],
        exampleSnippet: `10-Minute Talk Skeleton:
- 0:00–1:00 | Hook + Stakes ("Last month, 42% of new users quit on screen two...")
- 1:00–1:30 | Thesis + Roadmap ("Here are the 3 fixes that cut drop-off in half.")
- 1:30–7:30 | Pillar 1 -> Pillar 2 -> Pillar 3 (1 data point + 1 micro-story each)
- 7:30–9:00 | Recap + Clear CTA ("Start by auditing screen two this week.")
- 9:00–10:00| Strong Closer -> Transition to Q&A`,
        commonMistake:
          'Dumping 10 minutes of chronological backstory ("First we formed a committee in January...") before ever explaining why the audience should care.',
        practiceTask:
          'Outline a 5-minute product demo or interview presentation using a 1-sentence Throughline, a 15-second Hook, 3 signposted points, and a memorable closing line.',
        checkQuestion:
          'Why is ending a talk with "That’s all I had, thanks" weaker than ending with a deliberate summary + call to action before opening Q&A?',
      },
      {
        title: 'Stage Presence, Vocal Variety & Taming Nerves',
        minutes: 35,
        concept:
          'Adrenaline before speaking is normal—great speakers channel that energy into clear projection and deliberate pacing rather than rushing at 200 words a minute. Mastering posture, eye contact, vocal contrast, and silence builds instant executive presence.',
        topics: [
          'Stage Presence & Vocal Variety',
          'Managing Speaking Anxiety',
          'Pacing, Pauses & Eliminating Fillers',
          'Virtual & Camera Presence',
        ],
        summaryNotes: [
          'Calm adrenaline before speaking with Box Breathing (4s inhale, 4s hold, 4s exhale) and memorizing your first 30 seconds cold.',
          'Ground your stance (feet shoulder-width apart, open hands around waist/chest height) instead of pacing nervously or hiding behind a podium.',
          'Use the "Lighthouse" eye-contact technique: hold gaze with one person for a full phrase (2–3 seconds), then smoothly shift to another section.',
          'On video calls, raise the camera to eye level, look directly into the lens when delivering key points, and keep framing from chest up.',
        ],
        exampleSnippet: `Vocal Delivery Drill (60-Second Record & Review):
1. Record yourself delivering your 60-second opening on phone video.
2. Listen once with audio only: mark every "um/actually", rushed sentence, and monotone drop.
3. Re-record exaggerating 1.5-second pauses after key numbers and dropping pitch firmly at sentence ends.`,
        commonMistake:
          'Speaking faster and quieter when nervous—or ending declarative sentences with an upward "question" inflection (uptalk) that undermines confidence.',
        practiceTask:
          'Record a 90-second video of your opening hook and Pillar 1, count filler words, and re-record replacing every filler with a silent 1-second pause.',
        checkQuestion:
          'Why does holding eye contact with one person per sentence feel more natural and engaging than sweeping your eyes rapidly across the room?',
      },
      {
        title: 'Slide Discipline & Visual Storytelling',
        minutes: 30,
        concept:
          'Slides exist to help your audience grasp ideas visually—not to serve as your speaker notes or printed handout. Clean layouts, generous contrast, highlighted charts, and zero wall-of-text bullets keep attention on your voice instead of squinting at paragraphs.',
        topics: [
          'Slide Discipline & Visuals',
          'Billboard Rule & Typography',
          'Highlighting Data Charts',
          'Separate Leave-Behind Decks',
        ],
        summaryNotes: [
          'Apply the 3-Second Billboard Rule: the audience should grasp a slide’s core visual takeaway in 3 seconds without reading paragraphs.',
          'Keep live presentation body text >= 24–28pt and titles >= 36–44pt; if it won’t fit at 24pt, split it across two slides.',
          'Grey out secondary bars/lines on charts and highlight ONLY the 1–2 data series your point relies on.',
          'Never read slides word-for-word; put detailed prose in Speaker Notes or a separate PDF "Leave-Behind" doc.',
        ],
        exampleSnippet: `Slide Cleanup Transformation:
BEFORE: Slide titled "Customer Survey Results" with 6 bullet lines (14pt font) + 8-slice pie chart.
AFTER: Slide titled "64% of Churn Happens in Week 1 Setup" -> Big "64%" stat callout on left + simple 3-bar highlighted chart on right.`,
        commonMistake:
          'Using full-sentence paragraphs on slides and reading them aloud while your audience finishes reading 3x faster and tunes you out.',
        practiceTask:
          'Take one text-heavy slide (6+ bullets or crowded table) and redesign it into two clean visual slides following the 24pt+ and 3-Second Billboard rules.',
        checkQuestion:
          'If leadership asks for a "detailed deck to read later" AND wants a crisp 10-minute live presentation, how should you handle the two formats?',
      },
      {
        title: 'Handling Q&A, Tough Questions & Thinking on Your Feet',
        minutes: 35,
        concept:
          'Many presenters nail the rehearsed talk and stumble during unscripted Q&A. Using a structured response framework—Pause, Clarify, Answer Directly, Prove/Bridge—helps you handle skeptical executives, hostile pushback, and gaps in knowledge without getting rattled.',
        topics: [
          'Handling Tough Q&A',
          'Bridging & Thinking on Your Feet',
          'PREP Framework for Impromptu Answers',
          'Owning Unknowns Gracefully',
        ],
        summaryNotes: [
          'Never rush into an answer: pause 2 seconds, nod, and repeat/summarize complex questions so the whole room hears and you gain thinking time.',
          'Use PREP for crisp impromptu answers: Point (direct answer first) -> Reason (why) -> Example/Data -> Point (restated close).',
          'If you don’t know an exact number, never guess—say "I don’t have the exact Q2 breakdown on hand, but I’ll verify with Finance and email you by 4 PM."',
          'In large rooms, take Q&A *before* your final closing 30-second recap so you—not a random skeptical question—get the last word.',
        ],
        exampleSnippet: `PREP Script for Impromptu Question ("Isn’t this rollout too risky before Diwali?"):
- Point: "Launching the full catalog would be risky, which is why we recommend a staged 10% pilot."
- Reason: "That isolates server load and lets support tune scripts before peak traffic."
- Example: "We used the same 10% gate for UPI autopay in June with zero downtime."
- Point: "So we get early conversion learnings safely ahead of Diwali."`,
        commonMistake:
          'Rambling for 3 minutes around a tough question without giving a clear yes/no/conditional answer upfront, or getting visibly defensive when challenged.',
        practiceTask:
          'Prepare 3 likely tough questions for your last project or presentation and script crisp 45-second PREP answers for each, including one "I don’t know yet" bridge.',
        checkQuestion:
          'Why is taking Q&A right *before* your final 30-second closing summary often stronger than ending the whole event right after the last question?',
      },
      {
        title: 'Smart Rehearsal, Timing Control & Live Adaptability',
        minutes: 30,
        concept:
          'Confidence on stage comes from deliberate out-loud rehearsal, not silently clicking through slides in your head. Practicing transitions, planning modular cut-points when time shrinks, and checking room/AV logistics eliminates last-minute panic.',
        topics: [
          'Rehearsal & Timing Control',
          'Modular Cut-Points (Accordion Method)',
          'Tech & AV Contingency Prep',
          'Post-Talk Feedback Loop',
        ],
        summaryNotes: [
          'Rehearse OUT LOUD standing up at least twice—silent reading hides tongue-twisters and runs 30% faster than spoken pacing.',
          'Build an "Accordion" plan: mark 1 middle example you can skip smoothly if the prior speaker runs over and your 15-minute slot drops to 10.',
          'Always carry an offline PDF backup + local video/font embed on a USB or local drive in case Wi-Fi drops.',
          'Arrive 15 minutes early to test mic, clicker, screen aspect ratio (16:9), and view the room from the back row.',
        ],
        exampleSnippet: `Pre-Stage 5-Minute AV Checklist:
[x] Laptop on Do Not Disturb / notifications off | Power plugged in
[x] Backup PDF exported & downloaded locally
[x] Clicker batteries & slide advance tested from speaking spot
[x] Water nearby; timer visible at podium/desk`,
        commonMistake:
          'Spending 90% of prep time polishing slide colors and 0% rehearsing transitions aloud, leading to rushing the final 4 slides in panic when the timer hits zero.',
        practiceTask:
          'Do one full standing, timed out-loud run of your 5-minute talk from Module 1, mark one 60-second Accordion cut-point, and verify it fits cleanly under 4:30.',
        checkQuestion:
          'Why does rehearsing a talk silently in your head almost always underestimate how long it will take live?',
      },
    ],
  },

  'problem-solving': {
    overview:
      'Develop structured analytical rigor to break messy, ambiguous workplace complaints into solvable root causes. Master MECE issue trees, 5 Whys/Fishbone diagnostics, data-backed hypothesis testing, and transparent trade-off decisions you can defend in any room.',
    keyTopics: [
      'Problem Framing & Definition',
      'MECE & Issue Trees',
      'Root-Cause Analysis (5 Whys/Fishbone)',
      'Pareto 80/20 Prioritization',
      'Hypothesis-Driven Analysis',
      'Data Validation & Bias Checks',
      'Trade-Off & Decision Matrices',
      'First-Principles Thinking',
      'Risk & Sensitivity Checks',
      'SCQA Recommendation Framing',
    ],
    summarySheet: [
      'Never jump straight to solutions—spend the first 20% of time defining the exact gap ("From X to Y by when, for whom, and how measured").',
      'Structure breakdowns using MECE (Mutually Exclusive, Collectively Exhaustive) Issue Trees so nothing overlaps and no major driver is missed.',
      'Use 5 Whys and Fishbone diagrams for operational failures; stop when you hit a controllable process/system cause, not human blame.',
      'Apply Pareto (80/20) before deep-diving: find the 20% of segments or error codes causing 80% of the pain.',
      'Lead with a testable Hypothesis ("We believe activation dropped due to OTP delays on Jio/Airtel") and try to *disprove* it fast with minimum data.',
    ],
    modules: [
      {
        title: 'Framing Ambiguous Problems & Defining Success',
        minutes: 35,
        concept:
          'In real jobs, problems rarely arrive neatly packaged—someone just says "Sales are down" or "Users hate the new checkout." Turning vague complaints into a sharp Problem Statement with clear scope, baseline metrics, and constraints prevents solving the wrong problem.',
        topics: [
          'Problem Framing & Definition',
          'Baseline vs Target Metrics',
          'Scope & Constraints Mapping',
          'Separating Symptoms from Causes',
        ],
        summaryNotes: [
          'Use a 4-part Problem Statement: Context (what changed) + Gap (current metric vs target) + Impact (why it matters) + Constraints (budget/time/rules).',
          'Always check measurement accuracy first—sometimes a "revenue drop" is actually a broken tracking tag or seasonality.',
          'Segment averages immediately: a flat 10% conversion rate might hide mobile dropping 20% while desktop rose 10%.',
          'Define what "Solved" looks like numerically before brainstorming fixes.',
        ],
        exampleSnippet: `Problem Statement Rewrite:
VAGUE: "Customer support is overwhelmed and clients are angry."
SHARP: "First-response time for Tier-1 billing tickets rose from 2h to 14h over 6 weeks, dropping CSAT from 91% to 76%. Goal: restore <=3h SLA within 30 days without adding headcount."`,
        commonMistake:
          'Accepting a stakeholder’s suggested fix as the problem statement ("We need to hire 3 more agents") before checking why ticket volume suddenly spiked.',
        practiceTask:
          'Take a vague complaint ("Our team misses sprint deadlines" or "Leads aren’t converting") and write a crisp 4-part Problem Statement with baseline metric, target, and constraints.',
        checkQuestion:
          'Why should you check whether a sudden metric drop is an analytics/reporting glitch or seasonal effect before launching a full investigation?',
      },
      {
        title: 'Structured Thinking with MECE & Issue Trees',
        minutes: 40,
        concept:
          'Without structure, brainstorming produces scattered checklists that miss obvious levers or double-count causes. MECE (Mutually Exclusive, Collectively Exhaustive) Issue Trees break any complex business metric or failure into clean, non-overlapping branches.',
        topics: [
          'MECE & Issue Trees',
          'Math Trees vs Conceptual Trees',
          'Pareto 80/20 Prioritization',
          'First-Principles Thinking',
        ],
        summaryNotes: [
          'MECE check: Can an item fit in two branches? (Not Mutually Exclusive). Could a major cause sit outside all branches? (Not Collectively Exhaustive).',
          'Use Math/Driver Trees whenever possible: Revenue = Traffic × Conversion Rate × Avg Order Value (guaranteed MECE!).',
          'Once the tree is built, prune aggressively using 80/20 data—don’t analyze a branch that affects only 2% of volume.',
          'Use First Principles when legacy assumptions block progress: break a cost or workflow down to its physical/time minimums.',
        ],
        exampleSnippet: `MECE Driver Tree — Why Did Monthly Profit Drop?
Profit = Revenue - Costs
  ├─ Revenue = (New Customers + Retained Customers) × ARPU
  │    ├─ New Customers: Traffic × Lead CVR × Close Rate
  │    └─ Retained: Prior Base × (1 - Churn Rate)
  └─ Costs = Fixed Costs (Rent/Salaries) + Variable Costs (COGS + Discounts + Refunds)`,
        commonMistake:
          'Building non-MECE lists like "Causes of low sales: (1) High price, (2) Poor marketing, (3) Bad product, (4) Discounts too low"—where price and discounts overlap and sales team execution is missing.',
        practiceTask:
          'Draw a 3-level MECE Issue Tree explaining "Why did our app’s weekly active users drop 18%?" or "Why did project delivery cost exceed budget by 25%?" and highlight the top 2 branches to test first.',
        checkQuestion:
          'Why is a mathematical equation (like Revenue = Price × Volume) the cleanest way to guarantee a MECE Issue Tree?',
      },
      {
        title: 'Root-Cause Analysis: 5 Whys & Fishbone Diagnostics',
        minutes: 40,
        concept:
          'Fixing surface symptoms guarantees the exact same fire will break out next month. Combining Fishbone (Ishikawa) brainstorming across People, Process, Tools, and Inputs with disciplined 5 Whys drills down to systemic, controllable root causes.',
        topics: [
          'Root-Cause Analysis (5 Whys/Fishbone)',
          'System vs Human Error',
          'Pareto Charting of Failure Modes',
          'Corrective vs Preventive Actions (CAPA)',
        ],
        summaryNotes: [
          'Use Fishbone categories (Process, People/Training, Technology/Tools, Data/Materials, Environment/Policy) so you don’t fixate only on "human mistake".',
          'In 5 Whys, verify each link with evidence ("Because X happened -> Y occurred") rather than guessing.',
          'Never stop at "Operator forgot"—ask "Why did the system allow a single lapse to ship an error?" (missing checklist, alert, or validation).',
          'Separate immediate Containment (patch the customer issue today) from Preventive Root Fix (stop recurrence).',
        ],
        exampleSnippet: `5 Whys Example (Wrong Invoice Tax Rate Sent to 40 Clients):
1. Why did 40 clients get wrong GST? -> Invoice template used 12% instead of 18%.
2. Why was 12% in the template? -> Rep copied an old Q1 category sheet.
3. Why did the rep copy an old sheet? -> Updated master rate table wasn’t linked in billing tool.
4. Why wasn’t it linked? -> Finance updates rates via PDF email, not the billing database.
Root Fix: Restrict billing tool to auto-pull HSN tax rates from one locked master table.`,
        commonMistake:
          'Stopping at "Why #2: Employee made a typo" and lecturing staff to "be more careful" instead of adding automated validation or checklists.',
        practiceTask:
          'Pick a recurring failure (missed client handoff, buggy release, or billing error), map 4 Fishbone branches, and trace one branch through a verified 5 Whys chain to a systemic preventive fix.',
        checkQuestion:
          'Why is "be more careful next time" almost never a valid root-cause fix?',
      },
      {
        title: 'Hypothesis Testing & Avoiding Analytical Biases',
        minutes: 40,
        concept:
          'Boiling the ocean by pulling 50 spreadsheets before having a point of view wastes weeks. Working like a scientist—forming clear testable hypotheses, checking minimum disconfirming evidence, and guarding against confirmation bias—gets you to truth in days.',
        topics: [
          'Hypothesis-Driven Analysis',
          'Data Validation & Bias Checks',
          'Minimum Viable Experiments',
          'Correlation vs Causation',
        ],
        summaryNotes: [
          'Write falsifiable hypotheses: "If [root cause X] is driving [metric drop Y], then segments without X should NOT show drop Y."',
          'Actively hunt for disconfirming data to defeat Confirmation Bias.',
          'Beware Survivorship Bias (studying only winning customers while ignoring churned ones) and Correlation vs Causation.',
          'Prefer cheap, fast tests (48-hour A/B slice, 10 user calls, log check) before committing to 3-month rebuilds.',
        ],
        exampleSnippet: `Hypothesis Card Template:
- Hypothesis: Checkout drop-off is caused by slow SMS OTP delivery on Android.
- Disconfirming Test: Compare Checkout CVR for Email/Google Login vs SMS OTP over the last 14 days.
- Kill/Keep Threshold: If SMS OTP CVR is >=5% lower than Email Login, prioritize OTP fallback; if equal, discard hypothesis.`,
        commonMistake:
          'Cherry-picking one supporting chart that validates your gut hunch while ignoring cohorts or metrics that contradict it.',
        practiceTask:
          'Write two competing hypotheses for a drop in repeat orders, define the fastest data check or small experiment to test each, and name one cognitive bias that could mislead the team.',
        checkQuestion:
          'If a company notices that customers who use its mobile app spend 2x more, why can’t you immediately conclude that forcing everyone onto the app will double revenue?',
      },
      {
        title: 'Trade-Off Reasoning, Decision Matrices & Defending Fixes',
        minutes: 40,
        concept:
          'Every real-world solution carries costs, risks, and second-order effects—there are rarely free lunches. Using weighted Decision Matrices, checking unintended consequences, and presenting your recommendation via SCQA lets you defend tough trade-offs clearly to senior stakeholders.',
        topics: [
          'Trade-Off & Decision Matrices',
          'Risk & Sensitivity Checks',
          'Second-Order Consequences',
          'SCQA Recommendation Framing',
        ],
        summaryNotes: [
          'Score 3 realistic options against weighted criteria (Impact 40%, Speed 25%, Cost 20%, Risk 15%)—including "Do Nothing" as baseline.',
          'Ask the Second-Order question: "If we enforce stricter QA gates to cut bugs, what happens to sprint velocity and sales promises?"',
          'Always attach an Owner, Leading Indicator KPI, and Rollback/Kill trigger to your chosen fix.',
          'Present the final case using SCQA (Situation, Complication, Question, Answer) with rejected alternatives summarized in 1 table.',
        ],
        exampleSnippet: `Weighted Trade-Off Matrix (1–5 scale):
Criteria (Weight)     | Opt A: Hire Agency | Opt B: Build In-House | Opt C: Hybrid Template
Impact (40%)          | 4 (1.6)            | 5 (2.0)               | 4 (1.6)
Time-to-Value (30%)   | 5 (1.5)            | 2 (0.6)               | 4 (1.2)
Total Cost (30%)      | 2 (0.6)            | 3 (0.9)               | 5 (1.5)
Weighted Score        | 3.7                | 3.5                   | 4.3 (Recommended)`,
        commonMistake:
          'Presenting only your favorite option as if it has zero downsides, leaving yourself vulnerable when an executive immediately asks about cost, risk, or what was sacrificed.',
        practiceTask:
          'Evaluate 3 candidate solutions to your Problem Statement from Module 1 using a weighted Trade-Off Matrix (Impact, Cost, Speed, Risk), identify one second-order effect, and draft a 1-paragraph SCQA recommendation.',
        checkQuestion:
          'Why does including "Do Nothing / Status Quo" as Option 0 in a trade-off matrix sharpen your business case?',
      },
    ],
  },
};
