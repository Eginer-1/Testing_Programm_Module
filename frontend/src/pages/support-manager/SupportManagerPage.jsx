import { useState } from 'react'
import { useSupportSocket } from '../../features/support-chat/useSupportSocket'

export function SupportManagerPage() {
  const [draft, setDraft] = useState('')
  const { rooms, activeRoomId, messages, status, error, openRoom, sendMessage, closeChat } =
    useSupportSocket('manager')

  const handleSend = (event) => {
    event.preventDefault()
    const text = draft.trim()
    if (!text) return
    sendMessage(text)
    setDraft('')
  }

  return (
    <section className="card">
      <h1>Панель менеджера поддержки</h1>
      <p className="muted">Статус соединения: {status}</p>
      {error ? <p className="error">{error}</p> : null}
      <div className="grid">
        <article className="card">
          <h3>Диалоги пользователей</h3>
          {rooms.map((room) => (
            <button key={room.roomId} type="button" className="ghost-btn wide" onClick={() => openRoom(room.roomId)}>
              {room.userEmail} ({room.unreadCount})
            </button>
          ))}
        </article>
        <article className="card">
          <h3>Активный диалог: {activeRoomId || 'не выбран'}</h3>
          <div className="messages">
            {messages.map((message) => (
              <div key={message.id + message.createdAt} className={message.senderType === 'manager' ? 'message user' : 'message support'}>
                <strong>{message.senderName}: </strong>
                {message.text}
              </div>
            ))}
          </div>
          <form onSubmit={handleSend} className="chat-form">
            <input
              className="input"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="Ответ пользователю..."
            />
            <button type="submit" className="cta-btn">
              Отправить
            </button>
          </form>
          <button type="button" className="ghost-btn wide" onClick={closeChat}>
            Закрыть диалог
          </button>
        </article>
      </div>
    </section>
  )
}
