const fs = require('fs');
const path = require('path');

const files = ['index.html', 'about.html', 'projects.html', 'skills.html', 'contact.html', 'handtracking.html'];
const dir = process.cwd();

files.forEach(file => {
  const filePath = path.join(dir, file);
  if (!fs.existsSync(filePath)) return;
  
  let content = fs.readFileSync(filePath, 'utf8');

  // Fix the missing JS injection for theme!
  if (!content.includes('id="theme-toggle"')) {
    content = content.replace(/<li><a href="contact\.html"[^>]*>Contact<\/a><\/li>/, 
      `$&
      <li><a href="#" class="nav-link" id="theme-toggle" style="font-size: 16px; padding: 4px 10px;" title="Toggle Day/Night Mode">🌙</a></li>`
    );
  }

  // Inject WebGL listener inside IIFE or before closing script if IIFE missing (like contact form)
  // Actually, wait! The WebGL object "sunMat" is inside an IIFE `(function() { ... })()`. A global event listener can be attached anywhere, but it must be INSIDE the IIFE to access `sunMat` and `particles`.
  if (content.includes('const sunMat = new THREE.MeshBasicMaterial') && !content.includes('theme-changed\', (e) => {')) {
    const webglListener = `
      // Theme Switch Logic WebGL Hook
      window.addEventListener('theme-changed', (e) => {
        const dark = e.detail.isDark;
        if(typeof sunMat !== 'undefined') gsap.to(sunMat.color, { r: dark ? 0.88 : 1, g: dark ? 0.91 : 0.84, b: dark ? 0.94 : 0, duration: 1.5 });
        if(typeof particles !== 'undefined' && particles.material) gsap.to(particles.material.color, { r: dark ? 0.4 : 1, g: dark ? 0.7 : 1, b: dark ? 1 : 1, duration: 1.5 });
      });
    `;
    // Place right before `})();` after animate / resize functions
    content = content.replace(/\s*}\)\(\);/, `\n${webglListener}\n    })();`);
  }

  // Global document theme switcher logic at the end of scripts
  if (!content.includes('Global Theme Switch Logic')) {
    const jsLogic = `
    // Global Theme Switch Logic
    const themeToggle = document.getElementById('theme-toggle');
    if (themeToggle) {
      // Check stored preference
      const currentTheme = localStorage.getItem('theme') || 'light';
      if (currentTheme === 'dark') {
          document.documentElement.setAttribute('data-theme', 'dark');
          themeToggle.textContent = '☀️';
          setTimeout(() => window.dispatchEvent(new CustomEvent('theme-changed', { detail: { isDark: true } })), 100);
      }

      themeToggle.addEventListener('click', (e) => {
        e.preventDefault();
        const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        const newTheme = isDark ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        themeToggle.textContent = isDark ? '🌙' : '☀️';
        window.dispatchEvent(new CustomEvent('theme-changed', { detail: { isDark: !isDark } }));
      });
    }
  </script>`;
    content = content.replace('</script>\n</body>', `${jsLogic}\n</body>`);
  }

  fs.writeFileSync(filePath, content);
  console.log('Fixed JS in ' + file);
});
