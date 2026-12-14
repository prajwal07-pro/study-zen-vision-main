type Message = { role: 'user' | 'assistant' | 'system'; content: string };

export async function askAI(messages: Message[], options: { temperature?: number; max_tokens?: number } = {}) {
  const response = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages, ...options }),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'AI request failed');
  if (typeof data.content !== 'string' || !data.content) throw new Error('AI returned an empty response');
  return data.content as string;
}
