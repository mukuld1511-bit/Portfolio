const fs = require('fs');
const path = require('path');

const files = ['index.html', 'about.html', 'projects.html', 'skills.html', 'contact.html'];
const dir = process.cwd();

files.forEach(file => {
  const filePath = path.join(dir, file);
  if (!fs.existsSync(filePath)) return;
  
  let content = fs.readFileSync(filePath, 'utf8');

  // 1. Inject Theme Variables
  // Replace from :root { ... } to the end of the root block
  content = content.replace(/:root\s*\{([\s\S]*?)\}/, (match, rootContent) => {
    // Keep existing, but swap backgrounds and ensure variables exist
    return `:root {${rootContent}
      --sun-1: #FFFBEB; --sun-2: #FFD60A; --orb-2-bg: rgba(255,255,255,0.4);
      --nav-bg: rgba(255,255,255,0.4); --nav-bg-scrolled: rgba(255,255,255,0.85);
      --cloud-op: 0.6; --green-op: 1; --bg-top: #A1C4FD; --bg-bot: #C2E9FB;
    }
    [data-theme="dark"] {
      --bg-top: #0A0F1F; --bg-bot: #1A1F35; --bg-card: rgba(12, 15, 30, 0.65);
      --text: #F8FAFC; --text-muted: #94A3B8; --border-glass: 1px solid rgba(255, 255, 255, 0.08);
      --sun-1: #E2E8F0; --sun-2: #94A3B8; --orb-2-bg: rgba(79, 70, 229, 0.15);
      --nav-bg: rgba(10, 15, 31, 0.6); --nav-bg-scrolled: rgba(10, 15, 31, 0.85);
      --cloud-op: 0.1; --green-op: 0;
    }`;
  });

  // 2. Update Body Background
  content = content.replace(/body\s*\{([^}]*background:\s*)linear-gradient\([^)]+\)([^}]*)\}/g, 
    'body {$1linear-gradient(135deg, var(--bg-top) 0%, var(--bg-bot) 100%)$2; transition: background 1.5s ease, color 0.5s ease; }'
  );

  // 3. Update Orbs
  content = content.replace(/\.orb-1\s*\{([^}]*background:\s*)radial-gradient\([^)]+\)([^}]*)\}/g, 
    '.orb-1 {$1radial-gradient(circle, var(--sun-1) 0%, var(--sun-2) 40%, rgba(255,214,10,0) 80%)$2; transition: background 1.5s ease; }'
  );
  content = content.replace(/\.orb-2\s*\{([^}]*background:\s*)rgba\([^)]+\)([^}]*)\}/g, 
    '.orb-2 {$1var(--orb-2-bg)$2; transition: background 1.5s ease; }'
  );

  // 4. Update Nav Backgrounds
  content = content.replace(/nav\s*\{([^}]*background:\s*)rgba\([^)]+\)([^}]*)\}/g, 
    'nav {$1var(--nav-bg)$2; transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1), background 1.5s ease; }'
  );
  content = content.replace(/nav\.scrolled\s*\{([^}]*background:\s*)rgba\([^)]+\)([^}]*)\}/g, 
    'nav.scrolled {$1var(--nav-bg-scrolled)$2 }'
  );

  // 5. Add Nature CSS
  if(!content.includes('.nature-layer')) {
    const natureCSS = `
    .nature-layer { position: fixed; inset: 0; pointer-events: none; z-index: 0; overflow: hidden; }
    .cloud { position: absolute; background: #fff; border-radius: 50%; filter: blur(40px); opacity: var(--cloud-op); transition: opacity 1.5s ease; }
    .cloud-1 { width: 500px; height: 150px; top: 15%; left: 5%; animation: floatCloud 22s infinite alternate; }
    .cloud-2 { width: 400px; height: 120px; top: 25%; right: 10%; animation: floatCloud 18s infinite alternate-reverse; }
    .cloud-3 { width: 600px; height: 200px; top: 5%; left: 50%; animation: floatCloud 25s infinite alternate; }
    .greenery { position: absolute; bottom: -50px; left: -10%; right: -10%; height: 35vh; background: radial-gradient(ellipse at bottom, rgba(34, 197, 94, 0.25) 0%, rgba(16, 185, 129, 0.1) 40%, transparent 70%); filter: blur(30px); opacity: var(--green-op); transition: opacity 1.5s ease; }
    @keyframes floatCloud { 0% { transform: translateY(0) translateX(0); } 100% { transform: translateY(-20px) translateX(30px); } }
    </style>`;
    content = content.replace('</style>', natureCSS);
  }

  // 6. Add Nature DOM
  if(!content.includes('<div class="nature-layer">')) {
    content = content.replace('<div class="scanlines"></div>', `<div class="scanlines"></div>
  <div class="nature-layer">
    <div class="cloud cloud-1"></div>
    <div class="cloud cloud-2"></div>
    <div class="cloud cloud-3"></div>
    <div class="greenery"></div>
  </div>`);
  }

  // 7. Add Toggle Button
  if(!content.includes('id="theme-toggle"')) {
    content = content.replace(/<li><a href="contact\.html"[^>]*>Contact<\/a><\/li>/, 
      `$&
      <li><a href="#" class="nav-link" id="theme-toggle" style="font-size: 16px; padding: 4px 10px;">🌙</a></li>`
    );
  }

  // 8. Add Theme JS Logic
  if(!content.includes('themeToggle.addEventListener')) {
    const jsLogic = `
      // Theme Switch Logic WebGL Hook
      window.addEventListener('theme-changed', (e) => {
        const dark = e.detail.isDark;
        if(typeof sunMat !== 'undefined') gsap.to(sunMat.color, { r: dark ? 0.88 : 1, g: dark ? 0.91 : 0.84, b: dark ? 0.94 : 0, duration: 1.5 });
        if(typeof particles !== 'undefined' && particles.material) gsap.to(particles.material.color, { r: dark ? 0.4 : 1, g: dark ? 0.7 : 1, b: dark ? 1 : 1, duration: 1.5 });
      });
    })();

    // Global Theme Switch Logic
    const themeToggle = document.getElementById('theme-toggle');
    if (themeToggle) {
      themeToggle.addEventListener('click', (e) => {
        e.preventDefault();
        const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        document.documentElement.setAttribute('data-theme', isDark ? 'light' : 'dark');
        themeToggle.textContent = isDark ? '🌙' : '☀️';
        window.dispatchEvent(new CustomEvent('theme-changed', { detail: { isDark: !isDark } }));
      });
    }
    `;
    // Place right at the end of the IIFE
    content = content.replace(/}\n\s*animate\(\);\n\s*}\)\(\);/, `}\n      animate();${jsLogic}`);
  }

  fs.writeFileSync(filePath, content);
  console.log('Updated ' + file);
});
