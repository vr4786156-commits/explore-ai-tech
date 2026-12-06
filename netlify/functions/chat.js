export default async (request) => {
  if (request.method !== "POST") {
    return new Response("POST required", { status: 405 });
  }

  const data = await request.json();

  return new Response(
    JSON.stringify({
      reply: "Explore AI Tech Backend Connected! आपका सवाल: " + data.message
    }),
    {
      headers: {
        "Content-Type": "application/json"
      }
    }
  );
};
