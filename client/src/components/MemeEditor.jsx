import { useState, useRef } from 'react'
import html2canvas from 'html2canvas'
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'

const MemeEditor = ({ image, texts, updateText }) => {
    const memeRef = useRef(null)
    const { user, token } = useAuth()
    const navigate = useNavigate()
    const [isSaving, setIsSaving] = useState(false)
    const [draggingId, setDraggingId] = useState(null)
    const [dragStart, setDragStart] = useState({ x: 0, y: 0 })

    const handleDownload = async () => {
        if (memeRef.current) {
            const canvas = await html2canvas(memeRef.current, {
                useCORS: true,
                backgroundColor: null
            })
            const dataUrl = canvas.toDataURL('image/png')
            const link = document.createElement('a')
            link.download = 'meme.png'
            link.href = dataUrl
            link.click()
        }
    }

    const handleSave = async () => {
        if (!user) {
            alert('Please login to save memes!')
            navigate('/login')
            return
        }

        if (memeRef.current) {
            setIsSaving(true)
            try {
                const canvas = await html2canvas(memeRef.current, {
                    useCORS: true,
                    backgroundColor: null
                })

                canvas.toBlob(async (blob) => {
                    const formData = new FormData()
                    formData.append('image', blob, 'meme.png')
                    formData.append('topText', texts[0]?.content || '')
                    formData.append('bottomText', texts[1]?.content || '')

                    const response = await fetch('http://localhost:3001/api/memes', {
                        method: 'POST',
                        headers: {
                            'Authorization': `Bearer ${token}`
                        },
                        body: formData
                    })

                    if (response.ok) {
                        alert('Meme saved to gallery!')
                        navigate('/gallery')
                    } else {
                        alert('Failed to save meme')
                    }
                    setIsSaving(false)
                })
            } catch (error) {
                console.error('Error saving meme:', error)
                setIsSaving(false)
            }
        }
    }

    const handleMouseDown = (e, textId) => {
        e.preventDefault()
        setDraggingId(textId)
        setDragStart({
            x: e.clientX,
            y: e.clientY
        })
    }

    const handleMouseMove = (e) => {
        if (!draggingId || !memeRef.current) return

        const rect = memeRef.current.getBoundingClientRect()
        const deltaX = ((e.clientX - dragStart.x) / rect.width) * 100
        const deltaY = ((e.clientY - dragStart.y) / rect.height) * 100

        const currentText = texts.find(t => t.id === draggingId)
        if (currentText) {
            updateText(draggingId, {
                position: {
                    x: Math.max(0, Math.min(100, currentText.position.x + deltaX)),
                    y: Math.max(0, Math.min(100, currentText.position.y + deltaY))
                }
            })
        }

        setDragStart({
            x: e.clientX,
            y: e.clientY
        })
    }

    const handleMouseUp = () => {
        setDraggingId(null)
    }

    const getTextStyle = (text) => ({
        color: text.textColor,
        WebkitTextStroke: `2px ${text.borderColor}`,
        textShadow: `
      2px 2px 0 ${text.borderColor},
      -2px -2px 0 ${text.borderColor},  
      2px -2px 0 ${text.borderColor},
      -2px 2px 0 ${text.borderColor},
      1px 1px 0 ${text.borderColor}
    `,
        fontFamily: 'Impact, sans-serif',
        fontSize: '2.5rem',
        fontWeight: 'bold',
        textTransform: 'uppercase',
        textAlign: 'center',
        position: 'absolute',
        width: '90%',
        left: `${text.position.x}%`,
        top: `${text.position.y}%`,
        transform: 'translate(-50%, -50%)',
        lineHeight: '1.2',
        wordWrap: 'break-word',
        cursor: 'move',
        userSelect: 'none'
    })

    const hasText = texts.some(t => t.content.trim() !== '')

    return (
        <div
            className="flex flex-col items-center gap-4 w-full"
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
        >
            <div
                ref={memeRef}
                className="relative max-w-full max-h-[600px] overflow-hidden rounded-xl shadow-xl bg-black"
            >
                {image ? (
                    <img
                        src={image}
                        alt="Meme Template"
                        crossOrigin="anonymous"
                        className="block max-w-full max-h-[600px] object-contain"
                    />
                ) : (
                    <div className="w-[500px] h-[500px] flex items-center justify-center text-gray-400 dark:text-gray-600 bg-gray-200 dark:bg-gray-800">
                        Select an image to start
                    </div>
                )}

                {image && texts.map((text) => (
                    text.content && (
                        <div
                            key={text.id}
                            style={getTextStyle(text)}
                            onMouseDown={(e) => handleMouseDown(e, text.id)}
                            className={draggingId === text.id ? 'opacity-80' : ''}
                        >
                            {text.content}
                        </div>
                    )
                ))}
            </div>

            {image && (
                <div className="flex gap-3">
                    <button
                        onClick={handleDownload}
                        className="px-6 py-3 bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-gray-100 rounded-full font-semibold text-lg shadow-sm transition-transform hover:scale-105"
                    >
                        Download
                    </button>

                    <button
                        onClick={handleSave}
                        disabled={isSaving}
                        className="px-6 py-3 bg-gradient-to-r from-primary to-accent text-white rounded-full font-semibold text-lg shadow-lg transition-transform hover:scale-105 disabled:opacity-70 disabled:hover:scale-100"
                    >
                        {isSaving ? 'Saving...' : 'Save to Gallery'}
                    </button>
                </div>
            )}

            {image && hasText && (
                <p className="text-sm text-gray-500 dark:text-gray-400 text-center">
                    💡 Tip: Click and drag any text to reposition it!
                </p>
            )}
        </div>
    )
}

export default MemeEditor
