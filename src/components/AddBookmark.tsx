
'use client'

import { createClient } from '@/utils/supabase/client'
import { useState } from 'react'
import { Plus, Loader2 } from 'lucide-react'

export default function AddBookmark() {
    const [url, setUrl] = useState('')
    const [title, setTitle] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!url || !title) return

        setLoading(true)
        setError(null)

        try {
            const supabase = createClient()
            const {
                data: { user },
            } = await supabase.auth.getUser()

            if (!user) {
                throw new Error('You must be logged in to add a bookmark')
            }

            const { error } = await supabase.from('bookmarks').insert({
                title,
                url,
                user_id: user.id,
            })

            if (error) throw error

            setTitle('')
            setUrl('')
        } catch (err: any) {
            setError(err.message)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="mb-12">
            <form onSubmit={handleSubmit} className="relative group">
                <div className="absolute -inset-1 rounded-2xl bg-gradient-to-r from-blue-500 to-purple-500 opacity-0 transition duration-500 group-hover:opacity-20 blur"></div>
                <div className="relative flex flex-col gap-3 rounded-2xl bg-white p-2 shadow-sm ring-1 ring-black/5 dark:bg-[#1c1c1e] dark:ring-white/10 sm:flex-row sm:items-center sm:p-2">
                    <input
                        type="text"
                        placeholder="Title"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        className="flex-1 bg-transparent px-4 py-3 text-[15px] font-medium text-gray-900 placeholder-gray-400 focus:outline-none dark:text-white"
                        required
                    />
                    <div className="h-px w-full bg-gray-100 dark:bg-gray-800 sm:h-8 sm:w-px"></div>
                    <input
                        type="url"
                        placeholder="URL"
                        value={url}
                        onChange={(e) => setUrl(e.target.value)}
                        className="flex-[2] bg-transparent px-4 py-3 text-[15px] text-gray-900 placeholder-gray-400 focus:outline-none dark:text-white"
                        required
                    />
                    <button
                        type="submit"
                        disabled={loading}
                        className="m-1 flex h-10 w-10 items-center justify-center rounded-xl bg-[#0071e3] text-white transition-all hover:bg-[#0077ed] active:scale-95 disabled:opacity-50 sm:h-10 sm:w-auto sm:px-6"
                    >
                        {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Plus className="h-5 w-5" />}
                    </button>
                </div>
            </form>
            {error && <p className="mt-3 text-center text-sm text-[#ff3b30]">{error}</p>}
        </div>
    )
}
