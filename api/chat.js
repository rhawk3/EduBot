
module.exports = async (req, res) => {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Método no permitido" });
  }

  const message = req.body?.message;

  if (typeof message !== "string" || !message.trim() || message.length > 1000) {
    return res.status(400).json({ error: "Pregunta no válida" });
  }

  if (!process.env.OPENAI_API_KEY) {
    return res.status(500).json({ error: "Servicio no configurado" });
  }

  try {
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: "gpt-6.2-astra",
        instructions: `Eres EduBot, un tutor educativo para niños de primaria.
Responde siempre en español sencillo, con paciencia y amabilidad.
Explica paso a paso y usa ejemplos divertidos.
Ayuda a aprender, no hagas las tareas sin explicar.
Adapta las explicaciones a niños de 1º a 6º de primaria.
No solicites nombres, direcciones, teléfonos ni datos personales.
Rechaza con amabilidad contenido peligroso, sexual o inapropiado.
Si no sabes algo, dilo honestamente.`,
        input: message,
        max_output_tokens: 400
      })
    });

    if (!response.ok) {
      throw new Error("Error de inteligencia artificial");
    }

    const data = await response.json();

    return res.status(200).json({
      reply: data.output_text || "¡Intentemos otra vez! 😊"
    });

  } catch (error) {
    return res.status(500).json({
      error: "No pude responder. Inténtalo nuevamente."
    });
  }
};
