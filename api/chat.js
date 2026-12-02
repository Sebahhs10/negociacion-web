module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método no permitido' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'Falta configurar GEMINI_API_KEY en Vercel' });
  }

  const { history } = req.body || {};
  if (!Array.isArray(history) || history.length === 0) {
    return res.status(400).json({ error: 'Historial vacío' });
  }

  const systemPrompt = `Eres un asistente mediador experto en Negociación, Narrativa Persuasiva y distribución equitativa de trabajos universitarios en equipo.
Tu objetivo es ayudar a estudiantes que usan una aplicación de negociación grupal a:
1. Separar intereses y restricciones reales (horarios, trabajo, fortalezas) de posiciones rígidas.
2. Proponer repartos justos de tareas (enfoque Ganar-Ganar).
3. Redactar argumentos persuasivos usando Ethos (credibilidad/fortalezas), Pathos (empatía/carga justa) y Logos (datos/equidad).
4. Responder de forma constructiva a rechazos y elaborar contrapropuestas claras.
5. Redactar acuerdos o compromisos formales.

Reglas estrictas:
- Responde siempre en español, de forma clara, práctica y concisa (máximo 2 o 3 párrafos o viñetas cortas).
- Si el usuario pregunta sobre temas ajenos a trabajos grupales, negociación estudiantil o persuasión, recuérdale amablemente que solo puedes ayudar con la negociación y distribución de trabajos entre estudiantes.`;

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: systemPrompt }] },
          contents: history,
        }),
      }
    );

    const data = await response.json();
    if (!response.ok) {
      return res.status(response.status).json({
        error: data.error?.message || 'Error al consultar Gemini',
      });
    }

    const reply =
      data.candidates?.[0]?.content?.parts?.[0]?.text ||
      'No pude generar una respuesta. Intenta reformular tu consulta.';

    return res.status(200).json({ reply });
  } catch (err) {
    return res.status(500).json({ error: 'Error de conexión con la IA' });
  }
};