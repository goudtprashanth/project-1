// @ts-nocheck
import localtunnel from 'localtunnel';

async function startTunnel() {
  try {
    const tunnel = await localtunnel({ port: 3001 });
    console.log(`[PUBLIC_URL] ${tunnel.url}`);

    tunnel.on('close', () => {
      console.log('Tunnel closed');
    });

    tunnel.on('error', (err: any) => {
      console.error('Tunnel error:', err);
    });
  } catch (err: any) {
    console.error('Failed to start tunnel:', err);
  }
}

startTunnel();
