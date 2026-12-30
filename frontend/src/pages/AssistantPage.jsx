import { useState } from 'react'
import { Icon } from '../components/Icons.jsx'
import { StatusChip } from '../components/StatusBadge.jsx'
import {
  SUGGESTED_PROMPTS,
  buildGroundedAnswer
} from '../utils/explanations.js'

export function AssistantPage({ activeRecord, history, onSelectRecord }) {
  const contextKey = activeRecord?.id || '__none__'
  const [input, setInput] = useState('')
  const [threadsByRecord, setThreadsByRecord] = useState({})

  const welcomeAnswer = buildGroundedAnswer(
    'Why did this verification pass or fail?',
    activeRecord
  )
  const extraMessages = threadsByRecord[contextKey] || []

  const askQuestion = (questionText) => {
    const trimmed = questionText.trim()
    if (!trimmed) {
      return
    }

    const answer = buildGroundedAnswer(trimmed, activeRecord)
    setThreadsByRecord((prev) => ({
      ...prev,
      [contextKey]: [
        ...(prev[contextKey] || []),
        { id: `${Date.now()}-u`, role: 'user', text: trimmed },
        { id: `${Date.now()}-a`, role: 'assistant', answer }
      ]
    }))
    setInput('')
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    askQuestion(input)
  }

  return (
    <>
      <div className="kc-callout kc-callout--warning">
        <Icon name="info" size={18} />
        <span>
          <strong>Local Grounded Explainer (no external LLM connected yet).</strong>{' '}
          Responses are generated deterministically in your browser strictly from
          actual KEYCHECK verification output. AI never replaces cryptographic
          verification or invents security assessments.
        </span>
      </div>

      <section className="kc-assistant-layout">
        <article className="kc-panel">
          <div className="kc-panel__header">
            <div>
              <h2>Verification Explanation Workspace</h2>
              <p>
                {activeRecord
                  ? `Explaining real output from record ${activeRecord.id}`
                  : 'General cryptographic Q&A until you run a verification'}
              </p>
            </div>
            <StatusChip status="LOCAL_ONLY" label="Rule-Based Mode" />
          </div>

          <div className="kc-chat-window" aria-live="polite">
            <div className="kc-msg kc-msg--assistant">
              <h4>{welcomeAnswer.title}</h4>
              {welcomeAnswer.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
              {welcomeAnswer.bullets.length > 0 && (
                <ul>
                  {welcomeAnswer.bullets.map((bullet) => (
                    <li key={bullet}>{bullet}</li>
                  ))}
                </ul>
              )}
              <span className="kc-msg__basis">{welcomeAnswer.basis}</span>
            </div>

            {extraMessages.map((msg) =>
              msg.role === 'user' ? (
                <div className="kc-msg kc-msg--user" key={msg.id}>
                  {msg.text}
                </div>
              ) : (
                <div className="kc-msg kc-msg--assistant" key={msg.id}>
                  <h4>{msg.answer.title}</h4>
                  {msg.answer.paragraphs.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                  {msg.answer.bullets.length > 0 && (
                    <ul>
                      {msg.answer.bullets.map((bullet) => (
                        <li key={bullet}>{bullet}</li>
                      ))}
                    </ul>
                  )}
                  <span className="kc-msg__basis">{msg.answer.basis}</span>
                </div>
              )
            )}
          </div>

          <form className="kc-chat-form" onSubmit={handleSubmit}>
            <input
              type="text"
              className="kc-input"
              placeholder="Ask why a check failed, or ask about SHA-256, RSA-1024, or simulated evidence…"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              aria-label="Ask explanation assistant"
            />
            <button
              type="submit"
              className="kc-btn kc-btn--primary"
              disabled={!input.trim()}
            >
              <Icon name="send" size={15} />
              Explain
            </button>
          </form>
        </article>

        <aside style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="kc-panel">
            <div className="kc-panel__header" style={{ marginBottom: '12px' }}>
              <div>
                <h3>Active Context Record</h3>
                <p>Switch which real verification run is being explained</p>
              </div>
            </div>
            {history.length === 0 ? (
              <p style={{ fontSize: '12.5px', color: 'var(--kc-text-muted)' }}>
                No saved runs yet. Complete a key verification to ground explanations
                in real results.
              </p>
            ) : (
              <select
                className="kc-input"
                value={activeRecord?.id || ''}
                onChange={(event) => {
                  const found = history.find((item) => item.id === event.target.value)
                  if (found) {
                    onSelectRecord(found)
                  }
                }}
                aria-label="Select verification record"
              >
                {history.map((record) => (
                  <option value={record.id} key={record.id}>
                    {record.id} — {record.overallStatus.replaceAll('_', ' ')}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="kc-panel">
            <div className="kc-panel__header" style={{ marginBottom: '12px' }}>
              <div>
                <h3>Suggested Questions</h3>
                <p>Click to generate a plain-English answer</p>
              </div>
            </div>
            <div className="kc-prompt-list">
              {SUGGESTED_PROMPTS.map((prompt) => (
                <button
                  type="button"
                  key={prompt}
                  className="kc-prompt-btn"
                  onClick={() => askQuestion(prompt)}
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        </aside>
      </section>
    </>
  )
}
