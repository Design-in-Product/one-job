# Card Deck UI Layout Specification

## Problem Statement

The current card deck implementation has incorrect proportions and layout issues:
- Cards display as extremely tall, narrow bookmarks instead of proper playing cards
- The w-72 h-96 (18rem × 24rem) dimensions create an unrealistic 3:4 aspect ratio 
- Mobile usability is compromised by inappropriate sizing
- Visual hierarchy and content layout need refinement

## Design Goals

1. **Realistic Playing Card Proportions**: Standard playing card ratio is ~5:7 (63mm × 88mm)
2. **Mobile-First Responsive**: Optimized for mobile interaction, graceful desktop scaling  
3. **Content Hierarchy**: Clear visual organization of card back and front content
4. **Touch-Friendly**: Adequate size for swipe gestures and tap interactions
5. **Brand Consistency**: Maintain One Job coral/orange theming

## Card Dimensions & Responsive Strategy

### Base Card Size
- **Aspect Ratio**: 5:7 (playing card standard)
- **Mobile**: 280px × 392px (35rem × 49rem in 0.5rem units)
- **Desktop**: 320px × 448px (40rem × 56rem in 0.5rem units)

### Responsive Breakpoints
```css
/* Mobile (default) */
.card { width: 280px; height: 392px; }

/* Tablet/Desktop */
@media (min-width: 768px) {
  .card { width: 320px; height: 448px; }
}

/* Large Desktop */
@media (min-width: 1200px) {
  .card { width: 360px; height: 504px; }
}
```

### Tailwind Implementation
```tsx
className="w-70 h-98 md:w-80 md:h-112 xl:w-90 xl:h-126"
```

## Layout Container Strategy

### Viewport Usage
- **Card Area**: 70-80% of viewport height maximum
- **Centering**: Perfect horizontal and vertical centering
- **Padding**: Minimum 1rem from viewport edges
- **Safe Area**: Consider mobile safe areas and demo banner

### Container Structure
```tsx
<div className="flex-1 relative min-h-0"> {/* Flex container */}
  <div className="absolute inset-4 flex items-center justify-center"> {/* Center container */}
    <motion.div className="w-70 h-98 ..."> {/* Card */}
      {/* Card content */}
    </motion.div>
  </div>
</div>
```

## Card Back Design Specification

### Visual Hierarchy (Top to Bottom)
1. **Logo Area**: Upper 30% of card
2. **Brand Name**: Center 20% of card  
3. **Action Hint**: Lower 30% of card
4. **Decorative Space**: Remaining 20%

### Logo Implementation
- **Image Source**: `/one-logo.png` (restore original One Job logo)
- **Size**: 64px × 64px (fixed, not responsive)
- **Position**: Centered horizontally, 25% from top
- **Fallback**: SVG icon if image fails to load

### Background & Styling
- **Background**: Subtle gradient or solid color
- **Border**: 2px border with rounded corners
- **Shadow**: Subtle drop shadow for depth
- **Theme**: Coral/orange brand colors

## Card Front (Task) Design

### Content Areas
1. **Header**: Task title + substack indicator (15%)
2. **Body**: Task description (60%) 
3. **Footer**: Action buttons/swipe indicators (25%)

### Responsive Text
- **Title**: 18px → 20px → 22px (mobile → tablet → desktop)
- **Description**: 14px → 15px → 16px
- **Action Text**: 12px → 13px → 14px

## Implementation Priority

### Phase 1: Fix Basic Proportions
1. Replace w-72 h-96 with proper 5:7 aspect ratio
2. Implement responsive sizing
3. Test mobile usability

### Phase 2: Content Layout
1. Restore one-logo.png image
2. Implement proper visual hierarchy
3. Refine spacing and typography

### Phase 3: Polish
1. Animation refinements
2. Accessibility improvements  
3. Performance optimization

## Technical Notes

### Tailwind Custom Classes
May need to add custom Tailwind utilities for non-standard sizes:
```js
// tailwind.config.js
extend: {
  spacing: {
    '70': '17.5rem',  // 280px
    '98': '24.5rem',  // 392px
  }
}
```

### Image Handling
- Ensure `/one-logo.png` is included in deployment pipeline
- Add error handling for missing images
- Consider WebP/AVIF formats for performance

### Performance Considerations
- Use CSS transforms for animations (not layout properties)
- Minimize repaints during swipe interactions
- Consider using will-change for animated elements

## Success Criteria

✅ **Proportions**: Card looks like a realistic playing card, not a bookmark  
✅ **Mobile UX**: Easy to swipe and tap on mobile devices  
✅ **Visual Hierarchy**: Clear content organization and readable text  
✅ **Brand Consistency**: Maintains One Job visual identity  
✅ **Performance**: Smooth animations and interactions  

## Next Steps

1. Update CardDeck.tsx with new dimensions
2. Test responsive behavior across devices  
3. Restore and properly position one-logo.png
4. Refine visual hierarchy and spacing
5. Deploy and validate on live demo