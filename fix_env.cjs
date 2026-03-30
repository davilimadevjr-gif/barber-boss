const { execSync } = require('child_process');

const vars = {
  'VITE_SUPABASE_PROJECT_ID': 'yuxnymxdyxevzvgevnka',
  'VITE_SUPABASE_URL': 'https://yuxnymxdyxevzvgevnka.supabase.co',
  'VITE_SUPABASE_PUBLISHABLE_KEY': 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inl1eG55bXhkeXhldnp2Z2V2bmthIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ2MzkyNDIsImV4cCI6MjA5MDIxNTI0Mn0.C9wjxJzCvKY3-KK6WG3npfN73utCnNcwHggSnlhXHA8'
};

for (const [key, value] of Object.entries(vars)) {
  console.log('Removing old ' + key);
  try {
    execSync(`npx.cmd vercel env rm ${key} production,preview,development -y`, {stdio: 'ignore'});
  } catch (e) {}
  
  console.log('Adding new ' + key);
  try {
    execSync(`npx.cmd vercel env add ${key} production,preview,development`, {
      input: value,
      stdio: ['pipe', 'inherit', 'inherit']
    });
  } catch(e) {
    console.log('Error adding ' + key);
  }
}
console.log('Starting production deploy...');
execSync(`npx.cmd vercel --prod --yes`, {stdio: 'inherit'});
