import { useEffect, useRef, useState } from 'react'
import { io } from 'socket.io-client'

const SOCKET_URL = 'http://localhost:3000'

export function useSupportSocket(role) {
  const socketRef = useRef(null)
  const activeRoomIdRef = useRef(null)
  const [messages, setMessages] = useState([])
  const [rooms, setRooms] = useState([])
  const [activeRoomId, setActiveRoomId] = useState(null)
  const [status, setStatus] = useState('idle')
  const [error, setError] = useState('')

  useEffect(() => {
    activeRoomIdRef.current = activeRoomId
  }, [activeRoomId])

  useEffect(() => {
    const socket = io(SOCKET_URL, {
      autoConnect: true,
      transports: ['websocket'],
      withCredentials: true,
    })
    socketRef.current = socket
    setStatus('connecting')

    socket.on('connect', () => {
      setError('')
      socket.emit('support:join', { role }, (ack) => {
        if (!ack.ok) {
          setError(ack.message || 'Не удалось подключиться к чату')
          setStatus('error')
          return
        }
        setStatus('connected')
        if (ack.roomId) {
          setActiveRoomId(ack.roomId)
        }
      })
    })

    socket.on('support:history', (payload) => {
      if (role === 'manager' && activeRoomIdRef.current && payload.roomId !== activeRoomIdRef.current) {
        return
      }
      setActiveRoomId(payload.roomId)
      setMessages(payload.messages)
    })

    socket.on('support:message', (message) => {
      if (role === 'manager' && activeRoomIdRef.current && message.roomId !== activeRoomIdRef.current) {
        return
      }
      setMessages((prev) => [...prev, message])
    })

    socket.on('support:rooms', (nextRooms) => {
      setRooms(nextRooms)
    })

    socket.on('support:chat-closed', ({ roomId }) => {
      if (activeRoomIdRef.current === roomId) {
        setMessages([])
        setActiveRoomId(null)
      }
    })

    socket.on('connect_error', (eventError) => {
      setError(eventError.message)
      setStatus('error')
    })

    return () => {
      socket.disconnect()
      socketRef.current = null
      setMessages([])
      setRooms([])
      setActiveRoomId(null)
    }
  }, [role])

  const sendMessage = (text) => {
    const socket = socketRef.current
    if (!socket) return
    const message = text.trim()
    if (!message) return
    socket.emit('support:message', { roomId: activeRoomId, text: message }, (ack) => {
      if (!ack.ok) {
        setError(ack.message || 'Ошибка отправки')
      }
    })
  }

  const openRoom = (roomId) => {
    const socket = socketRef.current
    if (!socket) return
    setActiveRoomId(roomId)
    setMessages([])
    socket.emit('support:open-room', { roomId }, (ack) => {
      if (!ack.ok) {
        setError(ack.message || 'Комната недоступна')
      }
    })
  }

  const closeChat = () => {
    const socket = socketRef.current
    if (!socket || !activeRoomId) return
    socket.emit('support:close-chat', { roomId: activeRoomId }, (ack) => {
      if (!ack.ok) {
        setError(ack.message || 'Не удалось закрыть чат')
        return
      }
      setMessages([])
      setActiveRoomId(null)
    })
  }

  return {
    messages,
    rooms,
    activeRoomId,
    status,
    error,
    sendMessage,
    openRoom,
    closeChat,
  }
}
