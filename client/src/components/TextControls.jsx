import React from 'react'

const TextControls = ({ texts, updateText, addText, removeText }) => {
    return (
        <div className="flex flex-col gap-4">
            {texts.map((text, index) => (
                <div key={text.id} className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg border border-gray-200 dark:border-gray-600">
                    <div className="flex justify-between items-center mb-2">
                        <label className="font-semibold text-gray-700 dark:text-gray-300 text-sm">
                            Text {index + 1}
                        </label>
                        {texts.length > 1 && (
                            <button
                                onClick={() => removeText(text.id)}
                                className="text-red-500 hover:text-red-700 transition-colors"
                                aria-label="Remove text"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <circle cx="12" cy="12" r="10"></circle>
                                    <line x1="15" y1="9" x2="9" y2="15"></line>
                                    <line x1="9" y1="9" x2="15" y2="15"></line>
                                </svg>
                            </button>
                        )}
                    </div>

                    <div className="flex flex-col gap-3">
                        <input
                            type="text"
                            value={text.content}
                            onChange={(e) => updateText(text.id, { content: e.target.value })}
                            placeholder="Enter text"
                            className="w-full px-3 py-2 bg-white dark:bg-gray-600 text-gray-900 dark:text-gray-100 border border-gray-300 dark:border-gray-500 rounded-lg focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                        />

                        <div className="flex gap-3">
                            <div className="flex-1">
                                <label className="block mb-1 text-gray-600 dark:text-gray-400 text-xs">Text Color</label>
                                <div className="flex items-center gap-2">
                                    <input
                                        type="color"
                                        value={text.textColor}
                                        onChange={(e) => updateText(text.id, { textColor: e.target.value })}
                                        className="w-8 h-8 rounded cursor-pointer border-0"
                                    />
                                    <span className="text-gray-500 dark:text-gray-400 text-xs">{text.textColor}</span>
                                </div>
                            </div>

                            <div className="flex-1">
                                <label className="block mb-1 text-gray-600 dark:text-gray-400 text-xs">Border</label>
                                <div className="flex items-center gap-2">
                                    <input
                                        type="color"
                                        value={text.borderColor}
                                        onChange={(e) => updateText(text.id, { borderColor: e.target.value })}
                                        className="w-8 h-8 rounded cursor-pointer border-0"
                                    />
                                    <span className="text-gray-500 dark:text-gray-400 text-xs">{text.borderColor}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            ))}

            <button
                onClick={addText}
                className="w-full px-4 py-3 bg-gradient-to-r from-primary to-accent text-white rounded-lg font-semibold hover:shadow-lg transition-all flex items-center justify-center gap-2"
            >
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10"></circle>
                    <line x1="12" y1="8" x2="12" y2="16"></line>
                    <line x1="8" y1="12" x2="16" y2="12"></line>
                </svg>
                Add Text
            </button>
        </div>
    )
}

export default TextControls
