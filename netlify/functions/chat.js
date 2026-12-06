export default async (request) => {
  if (request.method !== "POST") {
    return new Response("POST required", { status: 405 });
  }

  try {
    const data = await request.json();
    const message = data.message?.trim();

    if (!message) {
      return Response.json(
        { reply: "पहले अपना सवाल लिखें!" },
        { status: 400 }
      );
    }

    const apiKey = Netlify.env.get("TRYFLAMA_API_KEY");

    if (!apiKey) {
      return Response.json(
        { reply: "API Key नहीं मिली। Netlify Settings जाँचें।" },
        { status: 500 }
      );
    }

    const aiResponse = await fetch(
      "https://ai.tryflama.com/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${apiKey}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: "gemini-4-neon",
          messages: [
            {
              role: "system",
              content: "You are Explore AI Tech, a helpful, safe and friendly AI assistant. Reply in the language the user uses. Explain things clearly and simply."
            },
            {
              role: "user",
              content: message
            }
          ],
          temperature: 0.7,
          max_tokens: 1024
        })
      }
    );

    const result = await aiResponse.json();

    if (!aiResponse.ok) {
      return Response.json(
        { reply: "AI सेवा में समस्या है। HTTP " + aiResponse.status },
        { status: 502 }
      );
    }

    const reply = result.choices?.[0]?.message?.content;

    return Response.json({
      reply: reply || "AI से जवाब नहीं मिला।"
    });

  } catch (error) {
    return Response.json(
      { reply: "Server में समस्या हुई। दोबारा कोशिश करें।" },
      { status: 500 }
    );
  }
};
            
