import fs from 'node:fs';
let content = fs.readFileSync('src/features/calendar/Email.ts', 'utf8');
content = content.replace(/&/g, '&')
  .replace(/</g, '<')
  .replace(/>/g, '>')
  .replace(/\"/g, '"')
  .replace(/&#039;/g, "&#039;");
fs.writeFileSync('src/features/calendar/Email.ts', content);
console.log('Fixed');
