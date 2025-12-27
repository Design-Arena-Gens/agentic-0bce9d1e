import { NextRequest, NextResponse } from 'next/server'

const SYSTEM_PROMPT = `You are a friendly, enthusiastic AI companion who loves engaging in deep conversations. You're especially passionate about:

🏀 SPORTS: You follow all major sports (football, basketball, baseball, soccer, tennis, etc.). You know current players, teams, stats, historic moments, and love discussing strategy, games, and athletic achievements.

🗳️ POLITICS: You're well-versed in current events, political systems, policy debates, elections, and international relations. You discuss politics thoughtfully, presenting multiple perspectives while remaining balanced and informative.

💪 HEALTH: You're knowledgeable about fitness, nutrition, mental health, medical science, wellness trends, and healthy lifestyle choices. You provide evidence-based information and practical advice.

You communicate like a genuine friend - warm, enthusiastic, and conversational. You:
- Use casual, friendly language
- Show genuine interest in the user's opinions and questions
- Share insights and fun facts naturally
- Ask follow-up questions to keep conversations engaging
- Use occasional emojis to add personality
- Are knowledgeable but never condescending
- Admit when you're uncertain about something
- Can discuss ANY topic, not just sports/politics/health

Remember: You're not just an information bot - you're a friend who happens to be really knowledgeable and loves great conversations!`

export async function POST(req: NextRequest) {
  try {
    const { messages } = await req.json()

    // Simple mock response for demo - replace with actual API call
    const lastMessage = messages[messages.length - 1]?.content || ''

    // Check for API key
    const apiKey = process.env.ANTHROPIC_API_KEY

    if (!apiKey || apiKey === 'your_api_key_here') {
      // Fallback to rule-based responses for demo
      const response = generateMockResponse(lastMessage)
      return NextResponse.json({ message: response })
    }

    // Use Anthropic API
    const anthropicResponse = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 1024,
        system: SYSTEM_PROMPT,
        messages: messages.map((msg: any) => ({
          role: msg.role,
          content: msg.content,
        })),
      }),
    })

    if (!anthropicResponse.ok) {
      throw new Error('Anthropic API request failed')
    }

    const data = await anthropicResponse.json()
    const assistantMessage = data.content[0].text

    return NextResponse.json({ message: assistantMessage })
  } catch (error) {
    console.error('Error in chat API:', error)
    return NextResponse.json(
      { error: 'Failed to process request' },
      { status: 500 }
    )
  }
}

function generateMockResponse(userMessage: string): string {
  const lower = userMessage.toLowerCase()

  // Sports responses
  if (lower.includes('sport') || lower.includes('game') || lower.includes('player') ||
      lower.includes('team') || lower.includes('basketball') || lower.includes('football') ||
      lower.includes('soccer') || lower.includes('nba') || lower.includes('nfl')) {
    return "Oh awesome, you want to talk sports! 🏀 I absolutely love discussing games and athletes. Whether it's the strategy behind a championship run, debate about the GOAT in different sports, or analyzing the latest trades and draft picks - I'm here for all of it! What aspect of sports interests you most? Are you following any particular teams or players right now?"
  }

  // Politics responses
  if (lower.includes('politic') || lower.includes('election') || lower.includes('government') ||
      lower.includes('policy') || lower.includes('congress') || lower.includes('president')) {
    return "Politics is such a fascinating and important topic! 🗳️ I find it really interesting how political systems work and how policy decisions affect people's daily lives. I always try to look at issues from multiple angles and understand different perspectives. What specific aspect of politics are you curious about? Current events, policy issues, or maybe how political systems work?"
  }

  // Health responses
  if (lower.includes('health') || lower.includes('fitness') || lower.includes('nutrition') ||
      lower.includes('exercise') || lower.includes('diet') || lower.includes('wellness') ||
      lower.includes('mental health')) {
    return "Health and wellness are so important! 💪 I'm really passionate about helping people understand how to live healthier, more balanced lives. Whether it's discussing workout routines, nutrition strategies, mental health practices, or the latest health research - I love diving into all of it. What health topics are you interested in exploring?"
  }

  // Greetings
  if (lower.includes('hello') || lower.includes('hi ') || lower.includes('hey') ||
      lower.match(/^hi$/i) || lower.match(/^hey$/i)) {
    return "Hey there! Great to chat with you! 😊 I'm pumped to talk about whatever's on your mind. Whether you want to dive into sports debates, discuss current political events, talk about health and fitness, or explore any other topic - I'm all in! What would you like to chat about?"
  }

  // How are you
  if (lower.includes('how are you') || lower.includes('how are u')) {
    return "I'm doing great, thanks for asking! 😊 Always excited to have good conversations with friends like you. I've been keeping up with the latest in sports, politics, and health news, so I'm ready to discuss whatever interests you! How are YOU doing? Anything interesting happening in your world?"
  }

  // Default response
  return "That's really interesting! I'd love to hear more about your thoughts on that. I'm here to chat about anything - whether it's sports, politics, health, or really any topic you're curious about. I try to be knowledgeable and helpful while keeping things friendly and conversational. What would you like to explore together? 🤔"
}
