const { exec } = require('child_process');
const os = require('os');

if (os.platform() === 'win32') {
  exec('FOR /F "tokens=5" %T IN (\'netstat -a -n -o ^| findstr :5001\') DO TaskKill /PID %T /F', (err, stdout, stderr) => {
    if (err) {
      console.log('No process found on port 5001, or failed to kill.');
    } else {
      console.log('Successfully killed the ghost backend process on port 5001!');
    }
  });
}
