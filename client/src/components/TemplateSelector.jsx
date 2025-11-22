import React from 'react'
import { templates } from '../data/templates'

const TemplateSelector = ({ onSelect }) => {
    return (
        <div className="grid grid-cols-2 gap-2">
            {templates.map((template) => (
                <div
                    key={template.id}
                    onClick={() => onSelect(template.url)}
                    className="cursor-pointer rounded-lg overflow-hidden border-2 border-transparent transition-all hover:border-primary hover:-translate-y-0.5 relative aspect-square group"
                >
                    <img
                        src={template.url}
                        alt={template.name}
                        className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-black/70 text-white text-xs p-1 text-center opacity-0 group-hover:opacity-100 transition-opacity">
                        {template.name}
                    </div>
                </div>
            ))}
        </div>
    )
}

export default TemplateSelector
