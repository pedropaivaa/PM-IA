const API_URL = 'https://api.groq.com/openai/v1/chat/completions';

// coloque sua chave aqui só para teste local
const apiKey = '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';

export async function sendMessageToGroq(messages) {
  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'llama-3.1-8b-instant',
        messages: [
          {
            role: 'system',
            content: 'Você é um assistente útil, direto e claro.',
          },
          ...messages,
        ],
        temperature: 0.7,
      }),
    });

    const data = await response.json();
    console.log('Resposta da Groq:', data);

    if (!response.ok) {
      return `Erro ${response.status}: ${data?.error?.message || 'falha ao gerar resposta'}`;
    }

    return data?.choices?.[0]?.message?.content || 'A IA não retornou resposta.';
  } catch (error) {
    console.log('Erro na requisição:', error);
    return `Erro de conexão: ${error?.message || 'desconhecido'}`;
  }
}