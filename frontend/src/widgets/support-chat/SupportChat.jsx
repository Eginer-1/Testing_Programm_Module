import { useMemo, useState } from 'react'
import { useSupportSocket } from '../../features/support-chat/useSupportSocket'
import { useAuth } from '../../app/providers/auth-context'

export function SupportChat() {
  const { user } = useAuth()
  const [isOpen, setIsOpen] = useState(false)
  const [draft, setDraft] = useState('')
  const isManager = user?.role === 'MANAGER' || user?.role === 'ADMIN'
  const { messages, status, error, sendMessage: sendSocketMessage, rooms, activeRoomId, openRoom, closeChat } =
    useSupportSocket(isManager ? 'manager' : 'user')

  const hint = useMemo(() => {
    if (isManager) {
      return 'Вы в режиме менеджера: выберите диалог и отвечайте пользователю.'
    }
    if (messages.length > 3) {
      return 'Оператор обычно отвечает в течение 3-5 минут.'
    }
    return 'Задайте вопрос по программе, оплате или трудоустройству.'
  }, [isManager, messages.length])

  const handleSubmit = (event) => {
    event.preventDefault()
    const text = draft.trim()
    if (!text) return
    sendSocketMessage(text)
    setDraft('')
  }

  return (
    <div className="chat-widget">
      <button type="button" className="cta-btn" onClick={() => setIsOpen((prev) => !prev)}>
        {isOpen ? 'Скрыть чат' : 'Чат поддержки'}
      </button>

      {isOpen ? (
        <section className="chat-box card">
          <h3>Поддержка</h3>
          <p className="muted">{hint}</p>
          <p className="muted">Статус: {status}</p>
          {isManager ? (
            <>
              <div className="messages">
                {rooms.map((room) => (
                  <button
                    key={room.roomId}
                    type="button"
                    className="ghost-btn wide"
                    onClick={() => openRoom(room.roomId)}
                  >
                    {room.userEmail} ({room.unreadCount})
                    {activeRoomId === room.roomId ? ' • открыт' : ''}
                  </button>
                ))}
              </div>
            </>
          ) : null}
          {error ? <p className="error">{error}</p> : null}
          <div className="messages">
            {messages.map((message) => (
              <div
                key={message.id + message.createdAt}
                className={message.senderType === 'user' ? 'message user' : 'message support'}
              >
                <strong>{message.senderName}: </strong>
                {message.text}
              </div>
            ))}
          </div>
          <form onSubmit={handleSubmit} className="chat-form">
            <input
              className="input"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="Введите ваш вопрос..."
            />
            <button type="submit" className="ghost-btn">
              Отправить
            </button>
          </form>
          {isManager ? (
            <button type="button" className="ghost-btn wide" onClick={closeChat}>
              Закрыть чат
            </button>
          ) : null}
        </section>
      ) : null}
    </div>
  )
}
