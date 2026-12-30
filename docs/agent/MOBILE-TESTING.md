# Mobile-first testing

Moved word for word out of `CLAUDE.md` on 2026-12-30, on xian's yes
("it sounds overdue and will make everyone's job lighter"). `CLAUDE.md`
keeps each rule in short and points here; this file is the full text,
with the reasons and the history. Change a rule in both places. The
whole file as it stood that day is in
`docs/archive/CLAUDE-MD-HISTORY.md`.

---

## MOBILE-FIRST TESTING REQUIREMENTS

### Testing Strategy

Since One Job is mobile-first, testing must include actual mobile devices:

1. **Laptop Testing**: Initial development and debugging
2. **Mobile Browser Testing**: Real device testing for touch interactions
3. **Swipe Gesture Verification**: Ensure complete/defer gestures work reliably
4. **Responsive Design Check**: Verify layout works across screen sizes

### Mobile Testing Checklist

```bash
# After any UI changes, verify:
- [ ] Swipe right completes tasks properly
- [ ] Swipe left defers tasks to bottom of stack  
- [ ] Tap opens task details modal
- [ ] Task form is usable on mobile keyboard
- [ ] Navigation between main tasks and substacks works
- [ ] Cards are appropriately sized for mobile screens
- [ ] Loading states don't break mobile experience
```

### Testing Commands

```bash
# Start development server for mobile testing:
npm run dev  # localhost:8081, this machine only (ONEJOB_DEV_LAN=1 for a phone). No backend needed.

# Verify mobile-critical components:
grep -r "swipe\|gesture\|touch" src/components/ --include="*.tsx"
grep -r "mobile\|responsive" src/ --include="*"
```
