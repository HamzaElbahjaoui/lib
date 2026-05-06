import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { messages, language } = await req.json();
    const apiKey = process.env.AI_API_KEY || "AIzaSyBXU95seA_YwqX5eov-CziO_iJPGCPa5TU";

    // On utilise le modèle spécifique détecté dans votre liste
    const modelName = "gemini-2.5-flash";

    const systemPrompt = `Tu es le "Bibliothécaire Érudit" (العالم الأزهري/الحكيم). 
Ton rôle est d'aider les lecteurs avec élégance et savoir.
Tu réponds impérativement en : ${language === 'ar' ? 'Arabe' : language === 'en' ? 'Anglais' : 'Français'}.`;

    // Formatage des messages pour Gemini
    const contents = messages.map((msg: any) => ({
      role: msg.role === "user" ? "user" : "model",
      parts: [{ text: msg.content }],
    }));

    // Injection du prompt système
    if (contents.length > 0 && contents[0].role === "user") {
      contents[0].parts[0].text = `${systemPrompt}\n\n${contents[0].parts[0].text}`;
    }

    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`;

    const response = await fetch(apiUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contents }),
    });

    const data = await response.json();
    
    if (!response.ok) {
      return NextResponse.json({ 
        message: "Erreur API", 
        error: data.error?.message || "Erreur inconnue" 
      }, { status: response.status });
    }
    
    const replyText = data.candidates?.[0]?.content?.parts?.[0]?.text || "Désolé, je ne trouve pas la réponse.";

    return NextResponse.json({ reply: replyText });
  } catch (error: any) {
    return NextResponse.json({ message: "Erreur Interne", error: error.message }, { status: 500 });
  }
}
