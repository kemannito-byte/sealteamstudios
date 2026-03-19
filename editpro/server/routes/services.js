const express = require('express');
const router = express.Router();

const SERVICES = [
  {
    id: 'wedding',
    category: 'photo',
    title: 'Wedding & Events',
    description: 'Full color correction, skin retouching, culling. We deliver a gallery that matches your style exactly.',
    includes: ['Color grading', 'Skin retouching', 'Culling & selection', 'Crop & straighten', 'Export in your format'],
    turnaround: '48–72 hours',
    pricing: { model: 'per-image', from: 0.50, unit: 'image' },
    icon: '◈'
  },
  {
    id: 'portrait',
    category: 'photo',
    title: 'Portrait Retouching',
    description: 'Natural-looking retouching for beauty, commercial, and headshot work.',
    includes: ['Skin smoothing', 'Blemish removal', 'Eye enhancement', 'Body contouring', 'Background cleanup'],
    turnaround: '24–48 hours',
    pricing: { model: 'per-image', from: 2.00, unit: 'image' },
    icon: '◉'
  },
  {
    id: 'product',
    category: 'photo',
    title: 'Product Editing',
    description: 'E-commerce ready. Background removal, color accuracy, and clipping paths.',
    includes: ['Background removal', 'Color correction', 'Shadow/reflection', 'Clipping paths', 'Multi-angle consistency'],
    turnaround: '24 hours',
    pricing: { model: 'per-image', from: 1.50, unit: 'image' },
    icon: '▣'
  },
  {
    id: 'real-estate',
    category: 'photo',
    title: 'Real Estate',
    description: 'HDR blending, sky replacements, and twilight conversions that make listings shine.',
    includes: ['HDR blending', 'Sky replacement', 'Twilight conversion', 'Vertical correction', 'Window pull'],
    turnaround: '12–24 hours',
    pricing: { model: 'per-image', from: 1.00, unit: 'image' },
    icon: '⬡'
  },
  {
    id: 'wedding-video',
    category: 'video',
    title: 'Wedding Highlight Reel',
    description: 'Cinematic storytelling. 3–5 min highlights or full-length films in your style.',
    includes: ['Rough & fine cut', 'Color grade', 'Music sync', 'Titles & credits', 'Export in multiple resolutions'],
    turnaround: '5–7 business days',
    pricing: { model: 'project', from: 150, unit: 'project' },
    icon: '▶'
  },
  {
    id: 'color-grading',
    category: 'video',
    title: 'Color Grading',
    description: 'Film-quality grade using DaVinci Resolve. Match your look or build a new one.',
    includes: ['Primary & secondary correction', 'LUT creation', 'Skin tone protection', 'Noise reduction', 'Delivery in RCX or XML'],
    turnaround: '2–4 business days',
    pricing: { model: 'hourly', from: 60, unit: 'hour' },
    icon: '◐'
  },
  {
    id: 'corporate-video',
    category: 'video',
    title: 'Corporate Video',
    description: 'Clean, professional edits with lower thirds, motion graphics, and branded delivery.',
    includes: ['Multi-cam sync', 'Lower thirds', 'Graphics & titles', 'Audio cleanup', 'Branded export'],
    turnaround: '3–5 business days',
    pricing: { model: 'project', from: 200, unit: 'project' },
    icon: '▷'
  },
  {
    id: 'social-media',
    category: 'video',
    title: 'Social Media Edits',
    description: 'Reels, TikToks, Shorts — fast, scroll-stopping cuts optimised for each platform.',
    includes: ['Platform-optimised cuts', 'Captions/subtitles', 'Sound design', 'Trending transitions', 'Same-day available'],
    turnaround: '24–48 hours',
    pricing: { model: 'per-image', from: 40, unit: 'video' },
    icon: '⬟'
  }
];

router.get('/', (req, res) => {
  const { category } = req.query;
  const result = category ? SERVICES.filter(s => s.category === category) : SERVICES;
  res.json(result);
});

router.get('/:id', (req, res) => {
  const service = SERVICES.find(s => s.id === req.params.id);
  if (!service) return res.status(404).json({ message: 'Service not found' });
  res.json(service);
});

module.exports = router;
