# Responsive Quiz Application

## Features

✅ **Perfect Screen Fit** - No scrolling required on any device
✅ **Fully Responsive** - Works on desktop, tablet, and mobile
✅ **Three Screens**:
   - Introduction/Instructions
   - Quiz Questions
   - Results/Score

## How to Access

Navigate to: `http://localhost:5173/quiz`

## How It Works

### 1. Introduction Screen
- Shows quiz title and logo
- Displays "How to Play" instructions
- Total number of questions
- "Start Quiz" button

### 2. Quiz Screen
- Question counter (e.g., "Question 1/5")
- Current score display
- Question text (clearly visible)
- 4 answer options
- Visual feedback:
  - Selected answer: Blue highlight
  - Correct answer: Green background with ✓
  - Wrong answer: Red background with ✗
- "Next" button (disabled until answer selected)

### 3. Results Screen
- Trophy icon 🏆
- Final score in a circular display
- Percentage score
- Motivational message based on performance:
  - 100%: "Perfect! Outstanding! 🌟"
  - 80-99%: "Excellent work! 🎉"
  - 60-79%: "Good job! 👍"
  - 40-59%: "Not bad! Keep practicing! 💪"
  - <40%: "Keep trying! You'll do better! 📚"
- "Play Again" button

## Responsive Design

### Desktop (>640px)
- Full-width card (max 600px)
- Large text and buttons
- Comfortable spacing

### Mobile (≤640px)
- Optimized padding and font sizes
- Touch-friendly buttons
- Reduced spacing for better fit

### Small Mobile (≤380px)
- Further optimized for small screens
- Compact layout
- Smaller fonts but still readable

### Landscape Mode
- Special handling for landscape orientation
- Reduced vertical spacing
- Scrollable content if needed

## Customization

### Add More Questions
Edit `quizData` array in `ResponsiveQuiz.jsx`:

```javascript
const quizData = [
  {
    question: "Your question here?",
    options: ["Option 1", "Option 2", "Option 3", "Option 4"],
    correct: 0 // Index of correct answer (0-3)
  },
  // Add more questions...
];
```

### Change Colors
Edit `responsive.module.css`:
- Primary gradient: `.container` background
- Button colors: `.btnPrimary` background
- Correct answer: `.correct` background
- Wrong answer: `.wrong` background

### Adjust Timing
In `ResponsiveQuiz.jsx`, find:
```javascript
setTimeout(() => {
  // ...
}, 1500); // Change this value (milliseconds)
```

## Technical Details

- **Framework**: React
- **Styling**: CSS Modules
- **State Management**: React Hooks (useState)
- **No External Dependencies**: Pure React implementation

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

## Performance

- Lightweight (no heavy libraries)
- Fast rendering
- Smooth animations
- No network requests (all data local)
