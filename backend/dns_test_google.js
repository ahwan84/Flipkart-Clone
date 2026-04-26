const dns = require('dns');
// Try to use Google DNS directly within Node
dns.setServers(['8.8.8.8', '8.8.4.4']);

dns.resolveSrv('_mongodb._tcp.cluster0.tm52ihj.mongodb.net', (err, addresses) => {
  if (err) {
    console.error('DNS Error (with Google DNS):', err);
  } else {
    console.log('Addresses:', addresses);
  }
});
