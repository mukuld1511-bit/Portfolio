# 🚀 Quick Setup Guide

## ⚡ 5-Minute Setup

### Step 1: Download Files
Download all 5 HTML files:
- `index.html`
- `about.html`
- `projects.html`
- `skills.html`
- `contact.html`

### Step 2: Open in Browser
- On Windows: Right-click `index.html` → Open with → Choose browser
- On Mac: Double-click `index.html`
- On Linux: Right-click → Open with → Choose browser

**That's it!** Your portfolio is live locally.

---

## 🎨 Essential Customizations (15 minutes)

### 1. Your Name & Title
Open `index.html`, find and edit:
```html
<h1>Hello, I'm Mukul</h1>
<p class="subtitle">Creative Developer | Full Stack Engineer | UI/UX Enthusiast</p>
```

### 2. Email Address
Open `contact.html`, find:
```html
<a href="mailto:hello@mukul.dev">hello@mukul.dev</a>
```
Replace with your email.

### 3. Social Media Links
In all pages, update these (usually in footer):
```html
<a href="https://github.com/YOUR-USERNAME">GitHub</a>
<a href="https://linkedin.com/in/YOUR-USERNAME">LinkedIn</a>
<a href="https://twitter.com/YOUR-USERNAME">Twitter</a>
```

### 4. Add Your Projects
Open `projects.html`, find the `projects` array and add yours:
```javascript
{
  id: 9,
  title: "Your Project Name",
  description: "What does this project do?",
  category: "web",  // or mobile, ai, design
  tags: ["React", "Node.js"],
  link: "https://github.com/your-project"
}
```

### 5. Update Skills
Open `skills.html`, edit skill percentages:
```html
<span class="skill-level">95%</span>  <!-- Change number -->
```

---

## 🎯 Quick Customization Checklist

- [ ] Update your name
- [ ] Update your title/tagline
- [ ] Add your email
- [ ] Update social media links
- [ ] Add 3-5 projects
- [ ] Update your skills
- [ ] Change colors (optional - see below)

---

## 🎨 Change Colors (Optional)

Want different colors? Edit the `<style>` section in any HTML file:

```css
:root {
  --primary: #00ff88;      /* Green - main accent */
  --secondary: #00d4ff;    /* Cyan - secondary */
  --accent: #ff006e;       /* Pink - accent */
}
```

Replace with your favorites:
- Primary (main): `#FF6B6B` (Red), `#4ECDC4` (Teal), `#FFD93D` (Yellow)
- Secondary: `#6C5CE7` (Purple), `#A29BFE` (Light Purple)
- Accent: `#FF7675` (Red), `#00B894` (Green)

---

## 📱 Preview on Different Devices

### Desktop
Open in browser, maximize window

### Mobile
- Chrome: Press F12, click phone icon (Toggle device toolbar)
- Firefox: Press Ctrl+Shift+M (or Cmd+Shift+M on Mac)
- Safari: Develop → Enter Responsive Design Mode

---

## 🌐 Deploy Online (Choose One)

### Option A: GitHub Pages (Free, Easiest)
1. Create account on github.com
2. Create new repository (name it anything)
3. Upload all 5 HTML files
4. Go to Settings → Pages → Select "main" branch
5. Your site is live at: `yourusername.github.io/repo-name`

### Option B: Netlify (Free, Easiest)
1. Go to netlify.com
2. Sign up with GitHub
3. Drag & drop your 5 HTML files
4. Your site is instantly live
5. Optional: Add custom domain for $12/year

### Option C: Vercel (Free)
1. Go to vercel.com
2. Connect GitHub or upload files
3. Click deploy
4. Live in seconds!

---

## ❓ Common Questions

### Q: How do I add my photo?
A: Uncomment this line in `about.html` and add your image:
```html
<img src="your-image.jpg" alt="Your name">
```

### Q: How do I add project screenshots?
A: In `projects.html`, replace:
```html
<div class="project-image">
  <span>Project ${project.id} Image</span>
</div>
```

With:
```html
<div class="project-image">
  <img src="path/to/your/image.jpg" alt="Project name">
</div>
```

### Q: Can I change the layout?
A: Yes! Edit CSS in the `<style>` section. Search for `grid-template-columns` to change grid layouts.

### Q: How do I make the contact form actually send emails?
A: Use a free service like:
- **Formspree**: formspree.io
- **EmailJS**: emailjs.com
- **Basin**: usebasin.com

Replace form submission code in `contact.html`.

### Q: Can I add dark/light mode?
A: Yes! But it requires more CSS. Check the color variables and add a toggle button.

---

## 🔍 Testing Checklist

Before sharing:
- [ ] All navigation links work
- [ ] No broken images
- [ ] Mobile looks good
- [ ] All text is spell-checked
- [ ] Social links point to your profiles
- [ ] Contact form works (or points to your email)
- [ ] Loads fast (images optimized)

---

## 📞 Need More Help?

### Common Issues:

**Pages won't load**
- Make sure all 5 files are in same folder
- Check file names: `index.html`, `about.html`, etc.

**Styles look broken**
- Clear browser cache (Ctrl+Shift+Delete)
- Try different browser
- Check CSS color codes are valid

**Navigation doesn't work**
- Verify file names match exactly
- Don't use spaces or special characters
- All files must be in same folder

---

## 🎓 Learning Resources

### HTML/CSS/JS
- MDN Web Docs: mdn.mozilla.org
- W3Schools: w3schools.com
- FreeCodeCamp: freecodecamp.org

### Design Inspiration
- Dribbble: dribbble.com
- Behance: behance.net
- Awwwards: awwwards.com

---

## 💡 Pro Tips

1. **Backup**: Keep a backup copy of original files
2. **Optimize Images**: Use TinyPNG or ImageOptim to compress
3. **Test Everything**: Check all links before deploying
4. **Keep Updated**: Regularly add new projects
5. **Ask for Feedback**: Share with friends/mentors
6. **Use Git**: Track changes with GitHub

---

## 🎉 You're All Set!

Your portfolio is ready. Now:
1. ✅ Customize it
2. ✅ Test it on mobile
3. ✅ Deploy online
4. ✅ Share the link!

**Time to impress!** 🚀

---

**Questions?** Check the full README.md file for detailed customization guide.
