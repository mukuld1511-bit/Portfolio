const fs = require('fs');
const path = require('path');

const files = ['index.html', 'about.html', 'projects.html', 'skills.html', 'contact.html', 'handtracking.html'];
const dir = process.cwd();

files.forEach(file => {
  const filePath = path.join(dir, file);
  if (!fs.existsSync(filePath)) return;
  
  let content = fs.readFileSync(filePath, 'utf8');

  // Fix body transition syntax error
  // Current bad syntax example: ` -webkit-font-smoothing: antialiased;\n    ; transition: background 1.5s ease, color 0.5s ease; }`
  content = content.replace(/;\s*;\s*transition:\s*background 1\.5s ease,\s*color 0\.5s ease;\s*\}/g, '; transition: background 1.5s ease, color 0.5s ease; }');

  // Also replace cases where it was rendered exactly as `; transition:` alone at the end
  content = content.replace(/antialiased;\s*;\s*transition/g, 'antialiased; transition');

  // Fix orb-1 syntax error: `radial-gradient(circle, var(--sun-1) 0%, var(--sun-2) 40%, rgba(255,214,10,0) 80%) 80%);`
  content = content.replace(/rgba\(255,214,10,0\)\s*80%\)\s*80%\);/g, 'rgba(255,214,10,0) 80%);');

  // Fix index.html body specifically which might have `\n    ; transition...`
  content = content.replace(/antialiased;\n\s*;\s*transition/g, 'antialiased;\n      transition');

  // Fix any remaining double semicolons
  content = content.replace(/; ; transition/g, '; transition');

  // Some files might have `opacity:0.9; ; transition:`
  content = content.replace(/opacity:\s*0\.9;\s*;\s*transition:/g, 'opacity: 0.9; transition:');

  fs.writeFileSync(filePath, content);
  console.log('Fixed syntax errors in ' + file);
});
