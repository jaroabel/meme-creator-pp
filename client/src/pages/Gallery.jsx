import React, { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'

const Gallery = () => {
    const [memes, setMemes] = useState([])
    const { user, token } = useAuth()

    const fetchMemes = async () => {
        try {
            const url = user ? `http://localhost:3001/api/memes?userId=${user.id}` : 'http://localhost:3001/api/memes'
            const response = await fetch(url)
            const data = await response.json()
            setMemes(data)
        } catch (error) {
            console.error('Error fetching memes:', error)
        }
    }

    useEffect(() => {
        fetchMemes()
    }, [user])

    const handleLike = async (memeId) => {
        if (!user) return alert('Please login to like memes')

        try {
            const response = await fetch(`http://localhost:3001/api/memes/${memeId}/like`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            })
            if (response.ok) {
                fetchMemes()
            } else {
                const data = await response.json()
                if (data.error) {
                    alert(data.error)
                }
            }
        } catch (error) {
            console.error('Error liking meme:', error)
        }
    }

    return (
        <div className="gallery-container">
            <h2 className="text-3xl font-bold text-center mb-8 dark:text-gray-100">Community Gallery</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {memes.map(meme => (
                    <div key={meme.id} className="bg-white dark:bg-gray-800 rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-shadow">
                        <img
                            src={`http://localhost:3001${meme.image_path}`}
                            alt="Meme"
                            className="w-full h-auto block"
                        />
                        <div className="p-4">
                            <div className="flex justify-between items-center">
                                <span className="text-gray-600 dark:text-gray-400 text-sm">By @{meme.username}</span>
                                {user && meme.user_id === user.id ? (
                                    <div className="flex items-center gap-1 text-gray-400 dark:text-gray-500 text-base cursor-not-allowed">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
                                        </svg>
                                        {meme.like_count}
                                    </div>
                                ) : (
                                    <button
                                        onClick={() => handleLike(meme.id)}
                                        className={`flex items-center gap-1 text-base transition-colors ${meme.liked_by_user ? 'text-red-500' : 'text-gray-400 dark:text-gray-500'
                                            } hover:text-red-500`}
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill={meme.liked_by_user ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
                                        </svg>
                                        {meme.like_count}
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}

export default Gallery
