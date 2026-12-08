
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

    if (apiKey) {
      try {
        const response = await fetch(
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

        if (response.ok) {
          const result = await response.json();
          const reply = result.choices?.[0]?.message?.content;

          if (reply) {
            return Response.json({
              reply,
              source: "TryFlama"
            });
          }
        }
      } catch (error) {
        // Offline backup will be used.
      }
    }

    const q = message.toLowerCase().trim();
    let reply = "";

    if (
      q.includes("भारत की राजधानी") ||
      q.includes("capital of india")
    ) {
      reply = "भारत की राजधानी नई दिल्ली है।";
    } else if (
      q.includes("नमस्ते") ||
      q.includes("hello") ||
      q.includes("hi")
    ) {
      reply = "नमस्ते! Explore AI Tech में आपका स्वागत है। मैं आपकी क्या मदद कर सकता हूँ?";
    } else if (
      q.includes("तुम कौन") ||
      q.includes("who are you")
    ) {
      reply = "मैं Explore AI Tech का Offline Backup Assistant हूँ।";
    } else if (
      q.includes("भारत के प्रधानमंत्री")
    ) {
      reply = "भारत के प्रधानमंत्री का वर्तमान नाम जानने के लिए ताजा सरकारी जानकारी जाँचें।";
    } else if (
      q.includes("धन्यवाद") ||
      q.includes("thank")
    ) {
      reply = "आपका स्वागत है! Explore AI Tech इस्तेमाल करने के लिए धन्यवाद।";
    } else {
      reply = "अभी AI सर्वर उपलब्ध नहीं है। आपका सवाल Offline Backup में समझ नहीं आया। कृपया कुछ देर बाद फिर कोशिश करें।";
    }

    return Response.json({
      reply,
      source: "Offline Backup"
    });

  } catch (error) {
    return Response.json({
      reply: "Server Error: " + error.message
    }, { status: 500 });
  }
};
                                 
