# Demo page debugging

Moved word for word out of `CLAUDE.md` on 2026-12-30, on xian's yes
("it sounds overdue and will make everyone's job lighter"). `CLAUDE.md`
keeps each rule in short and points here; this file is the full text,
with the reasons and the history. Change a rule in both places. The
whole file as it stood that day is in
`docs/archive/CLAUDE-MD-HISTORY.md`.

---

## DEMO PAGE DEBUGGING METHODOLOGY ⚡

### The "Monitor First, Fix Second" Approach

When demo functionality fails, **NEVER guess at solutions**. Use systematic monitoring to reveal the actual problem.

#### MANDATORY Debugging Process for Demo Issues

```bash
# 1. Add comprehensive console logging first
console.log('=== FUNCTION CALLED ===');
console.log('Target element:', document.getElementById('target'));
console.log('Element exists:', !!document.getElementById('target'));
console.log('Element properties:', element ? element.style : 'N/A');

# 2. Add debug buttons for direct testing
<button onclick="debugFunction()">Debug Test</button>

# 3. Monitor DOM changes that might interfere
setInterval(() => {
  const element = document.getElementById('target');
  if (!element) console.warn('Element disappeared!');
}, 1000);
```

#### Common Demo Page Gotchas (Learned from Experience)

**🚨 React App DOM Interference**
- **Problem**: React app removes/replaces DOM elements outside `#root`
- **Symptoms**: `getElementById()` returns `null` unexpectedly
- **Detection**: Element exists in HTML but not when JavaScript runs
- **Solution**: Monitor and auto-recreate removed elements
```javascript
// Monitor for React interference
function ensureElementExists() {
  const element = document.getElementById('target');
  if (!element && !localStorage.getItem('elementHidden')) {
    recreateElement();
  }
}
setInterval(ensureElementExists, 1000);
```

**🚨 DOMContentLoaded Timing Issues**
- **Problem**: Scripts run before DOM elements are ready
- **Symptoms**: Event listeners don't attach, elements not found
- **Detection**: Check `document.readyState` and element existence
- **Solution**: Always wrap in DOMContentLoaded or use monitoring
```javascript
console.log('Document ready state:', document.readyState);
document.addEventListener('DOMContentLoaded', function() {
  // Attach listeners here
});
```

**🚨 Event Listener Conflicts**
- **Problem**: Multiple scripts or React interfering with events
- **Symptoms**: Click events don't fire or fire unexpectedly
- **Detection**: Log every event and check `event.target`
- **Solution**: Use event.stopPropagation() strategically
```javascript
element.addEventListener('click', function(event) {
  console.log('Event fired, target:', event.target);
  event.stopPropagation(); // Prevent React interference
});
```

#### Debugging Commands for Demo Issues

```bash
# Check if GitHub Pages deployed correctly
curl -I https://onejob.co/demo.html
curl -I https://onejob.co/app/assets/index-[hash].js

# Verify asset paths in demo.html match deployed structure
grep "src=" demo.html
ls -la app/assets/

# Test React app loading in isolation
# Open browser dev tools and check:
# - Console errors
# - Network tab for failed asset loads
# - Elements tab for missing DOM elements
```

#### Demo Debugging Workflow (MANDATORY)

```
1. REPRODUCE → Confirm exact failure conditions
2. MONITOR → Add console logging throughout affected code  
3. DEPLOY → Push debugging version to staging
4. OBSERVE → Check browser console for actual vs. expected behavior
5. DIAGNOSE → Identify root cause from monitoring data
6. FIX → Address root cause, not symptoms
7. VERIFY → Test fix works in all scenarios
8. CLEAN → Remove debug logging in production version
```

#### Success Pattern: Instructions Panel Bug

**What we learned:**
- ❌ **Wrong assumption**: Event listeners not attaching properly
- ✅ **Actual cause**: React app removing DOM elements entirely
- 🔧 **Fix**: Monitor and auto-recreate removed elements
- ⚡ **Time saved**: 15 minutes vs. hours of DOM timing guesswork

**The debugging approach that worked:**
1. Added comprehensive console logging
2. Created debug button for direct testing  
3. Logged element existence at each step
4. Discovered React was removing elements
5. Implemented monitoring solution
