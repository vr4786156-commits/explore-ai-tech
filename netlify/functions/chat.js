
export default async (request) => {
  if (request.method !== "POST") {
    return new Response("POST required", {
      status: 405
    });
  }

  try {
    const data = await request.json();
    const message = data.message?.trim();

    if (!message) {
      return Response.json({
        reply: "पहले अपना सवाल लिखें!"
      }, { status: 400 });
    }

    const apiKey = process.env.TRYFLAMA_API_KEY;

    if (!apiKey) {
      return Response.json({
        reply: "Netlify में API Key नहीं मिली।"
      }, { status: 500 });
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
          model: "deepseek-v4.1-flash-1017",
          messages: [
            {
              role: "system",
              content: "You are Explore AI Tech. Reply clearly in the user's language."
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

    const text = await aiResponse.text();
    let result;

    try {
      result = JSON.parse(text);
    } catch {
      return Response.json({
        reply: "TryFlama HTTP " + aiResponse.status +
          ": " + text.slice(0, 250)
      }, { status: 502 });
    }

    if (!aiResponse.ok) {
      return Response.json({
        reply: "TryFlama HTTP " + aiResponse.status +
          ": " + (result.error?.message || result.message || "API Error")
      }, { status: 502 });
    }

    return Response.json({
      reply: result.choices?.[0]?.message?.content ||
        "AI से जवाब नहीं मिला।"
    });

  } catch (error) {
    return Response.json({
      reply: "Server Error: " + error.message
    }, { status: 500 });
  }
};
