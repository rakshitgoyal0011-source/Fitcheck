const fs = require('fs');

async function testImagen() {
  const apiKey = 'AIzaSyAQT22e8kRJtGiH-B-bVpjvBSgmYouexoE';
  try {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/imagen-3.0-generate-001:predict?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        instances: [ { prompt: "A red apple" } ],
        parameters: { sampleCount: 1 }
      })
    });
    const data = await res.json();
    console.log("Status:", res.status);
    if (data.predictions && data.predictions.length > 0) {
      console.log("Success, got base64 data length:", data.predictions[0].bytesBase64.length);
    } else {
      console.log("Data:", JSON.stringify(data).substring(0, 500));
    }
  } catch(e) {
    console.error("Error:", e);
  }
}
testImagen();
