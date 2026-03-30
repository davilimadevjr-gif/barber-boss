const { spawnSync } = require('child_process');

const envs = [
  { name: 'VITE_SUPABASE_PROJECT_ID', val: 'yuxnymxdyxevzvgevnka' },
  { name: 'VITE_SUPABASE_URL', val: 'https://yuxnymxdyxevzvgevnka.supabase.co' },
  { name: 'VITE_SUPABASE_PUBLISHABLE_KEY', val: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inl1eG55bXhkeXhldnp2Z2V2bmthIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ2MzkyNDIsImV4cCI6MjA5MDIxNTI0Mn0.C9wjxJzCvKY3-KK6WG3npfN73utCnNcwHggSnlhXHA8' }
];

const envTypes = ['production', 'preview', 'development'];

for (const envType of envTypes) {
  for (const env of envs) {
    console.log(`Adding ${env.name} to ${envType}...`);
    
    // First try to remove it so we don't get "already exists" error
    spawnSync('npx.cmd', ['vercel', 'env', 'rm', env.name, envType, '-y'], {
      stdio: 'ignore'
    });

    // Then add it
    const addResult = spawnSync('npx.cmd', ['vercel', 'env', 'add', env.name, envType], {
      input: env.val + '\n',
      encoding: 'utf-8',
      stdio: ['pipe', 'inherit', 'inherit']
    });

    if (addResult.status !== 0) {
      console.error(`Failed to add ${env.name} to ${envType}`);
    }
  }
}

console.log('All done! Deploying to production...');
const deployResult = spawnSync('npx.cmd', ['vercel', '--prod', '--yes'], {
  stdio: 'inherit'
});
if (deployResult.status === 0) {
  console.log('Deployed successfully!');
} else {
  console.error('Deployment failed.');
}
