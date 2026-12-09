// Función serverless de Vercel: recibe una foto y devuelve la ficha del producto.
// Sin ANTHROPIC_API_KEY configurada responde 503 y la página pasa a modo demo.

const PROMPT = `Sos redactor de catálogos para tiendas online de Argentina. Mirá la foto del producto y escribí su ficha en español rioplatense, con tono cercano y concreto, sin exagerar ni inventar datos que no se ven (si no sabés la medida o el material exacto, no lo pongas).
Respondé SOLO con un JSON válido con esta forma:
{
  "titulo": "nombre comercial corto, máximo 60 caracteres",
  "categoria": "categoría de tienda online",
  "descripcion_corta": "una oración que venda, máximo 140 caracteres",
  "descripcion": "dos párrafos cortos separados por \\n\\n",
  "caracteristicas": ["4 a 6 características visibles o claras"],
  "etiquetas": ["6 a 8 palabras clave para buscar el producto"],
  "instagram": "texto para un posteo de Instagram con 2 o 3 emojis y 5 hashtags al final"
}`;

module.exports = async function handler(req, res) {
    if (req.method !== 'POST') return res.status(405).json({ error: 'Usá POST' });

    const key = process.env.ANTHROPIC_API_KEY;
    if (!key) return res.status(503).json({ demo: true, error: 'Falta configurar la API key' });

    const { image, mediaType = 'image/jpeg', contexto = '' } = req.body || {};
    if (!image || typeof image !== 'string') return res.status(400).json({ error: 'Falta la imagen' });
    if (image.length > 4_000_000) return res.status(413).json({ error: 'La imagen es muy pesada' });
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(mediaType)) return res.status(400).json({ error: 'Formato no soportado' });

    try {
        const r = await fetch('https://api.anthropic.com/v1/messages', {
            method: 'POST',
            headers: { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' },
            body: JSON.stringify({
                model: process.env.ANTHROPIC_MODEL || 'claude-haiku-5-5',
                max_tokens: 1200,
                messages: [{
                    role: 'user',
                    content: [
                        { type: 'image', source: { type: 'base64', media_type: mediaType, data: image } },
                        { type: 'text', text: PROMPT + (contexto ? `\n\nDato extra del vendedor: ${String(contexto).slice(0, 300)}` : '') },
                    ],
                }],
            }),
        });
        if (!r.ok) return res.status(502).json({ error: 'El servicio de IA no respondió bien' });
        const data = await r.json();
        const text = (data.content || []).map(c => c.text || '').join('');
        const json = JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1));
        return res.status(200).json(json);
    } catch (e) {
        return res.status(500).json({ error: 'No se pudo generar la ficha' });
    }
}
