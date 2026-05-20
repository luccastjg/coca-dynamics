async function run() {
  try {
    console.log("Chamando o endpoint unpay para COCA153...");
    const res = await fetch('http://localhost:3001/api/cocas/unpay/COCA153', {
      method: 'PUT'
    });
    
    const status = res.status;
    const text = await res.text();
    console.log("Status:", status);
    console.log("Response text:", text.substring(0, 500));
  } catch (err) {
    console.error("Erro de conexão/chamada:", err);
  }
}

run();
