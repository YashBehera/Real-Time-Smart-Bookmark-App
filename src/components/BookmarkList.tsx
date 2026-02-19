
'use client'

import { createClient } from '@/utils/supabase/client'
import { useEffect, useState } from 'react'
import { Trash2, ExternalLink, Globe } from 'lucide-react'

type Bookmark = {
    id: string
    title: string
    url: string
    created_at: string
    user_id: string
}

export default function BookmarkList({ initialBookmarks }: { initialBookmarks: Bookmark[] }) {
    const [bookmarks, setBookmarks] = useState<Bookmark[]>(initialBookmarks)
    const [bookmarkToDelete, setBookmarkToDelete] = useState<string | null>(null)
    const supabase = createClient()

    useEffect(() => {
        setBookmarks(initialBookmarks)
    }, [initialBookmarks])

    useEffect(() => {
        const getUser = async () => {
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) return

            const channel = supabase
                .channel('realtime-bookmarks')
                .on(
                    'postgres_changes',
                    {
                        event: '*',
                        schema: 'public',
                        table: 'bookmarks',
                        filter: `user_id=eq.${user.id}`,
                    },
                    (payload) => {
                        if (payload.eventType === 'INSERT') {
                            setBookmarks((current) => [payload.new as Bookmark, ...current])
                        } else if (payload.eventType === 'DELETE') {
                            setBookmarks((current) =>
                                current.filter((bookmark) => bookmark.id !== payload.old.id)
                            )
                        }
                    }
                )
                .subscribe()

            return () => {
                supabase.removeChannel(channel)
            }
        }

        getUser()
    }, [supabase])

    const handleDeleteClick = (id: string) => {
        setBookmarkToDelete(id)
    }

    const confirmDelete = async () => {
        if (!bookmarkToDelete) return

        const id = bookmarkToDelete
        setBookmarkToDelete(null)

        // Optimistic update
        const previousBookmarks = [...bookmarks]
        setBookmarks((current) => current.filter((b) => b.id !== id))

        const { error } = await supabase.from('bookmarks').delete().eq('id', id)

        if (error) {
            console.error('Error deleting bookmark:', error)
            // Revert if error
            setBookmarks(previousBookmarks)
            alert('Error deleting bookmark')
        }
    }

    if (bookmarks.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-20 text-center">
                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gray-100 dark:bg-[#1c1c1e]">
                    <Globe className="h-8 w-8 text-gray-400" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 dark:text-white">No bookmarks yet</h3>
                <p className="mt-1 text-gray-500 dark:text-gray-400">Add a website to get started.</p>
            </div>
        )
    }

    return (
        <>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {bookmarks.map((bookmark) => (
                    <div
                        key={bookmark.id}
                        className="group relative flex flex-col justify-between overflow-hidden rounded-2xl bg-white p-6 shadow-sm transition-all hover:scale-[1.02] hover:shadow-xl dark:bg-[#1c1c1e] dark:shadow-none dark:hover:bg-[#2c2c2e]"
                    >
                        <div className="absolute right-4 top-4 opacity-0 transition-opacity group-hover:opacity-100">
                            <button
                                onClick={(e) => {
                                    e.preventDefault();
                                    handleDeleteClick(bookmark.id);
                                }}
                                className="rounded-full p-2 text-gray-400 hover:bg-gray-100 hover:text-red-500 dark:hover:bg-white/10"
                                title="Delete bookmark"
                            >
                                <Trash2 className="h-4 w-4" />
                            </button>
                        </div>

                        <a href={bookmark.url} target="_blank" rel="noopener noreferrer" className="block h-full">
                            <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
                                <Globe className="h-5 w-5" />
                            </div>

                            <h3 className="mb-1 text-[17px] font-semibold text-gray-900 line-clamp-1 dark:text-white">
                                {bookmark.title}
                            </h3>
                            <p className="text-[13px] text-gray-500 line-clamp-2 break-all dark:text-gray-400">
                                {new URL(bookmark.url).hostname}
                            </p>
                        </a>
                    </div>
                ))}
            </div>

            {/* Delete Confirmation Modal */}
            {bookmarkToDelete && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 backdrop-blur-sm p-4 animate-in fade-in duration-200">
                    <div className="w-full max-w-[320px] overflow-hidden rounded-3xl bg-white/80 p-6 shadow-2xl backdrop-blur-xl ring-1 ring-black/5 dark:bg-[#1c1c1e]/80 dark:ring-white/10 animate-in zoom-in-95 duration-200">
                        <div className="text-center">
                            <h3 className="text-[17px] font-semibold text-gray-900 dark:text-white">Delete Bookmark?</h3>
                            <p className="mt-2 text-[13px] text-gray-500 dark:text-gray-400 leading-relaxed">
                                Are you sure you want to delete "{bookmarks.find(b => b.id === bookmarkToDelete)?.title}"? This cannot be undone.
                            </p>
                        </div>
                        <div className="mt-6 flex flex-col gap-3">
                            <button
                                onClick={confirmDelete}
                                className="w-full rounded-xl bg-[#ff3b30] px-4 py-3 text-[15px] font-semibold text-white transition-all hover:bg-[#ff453a] active:scale-[0.98]"
                            >
                                Delete
                            </button>
                            <button
                                onClick={() => setBookmarkToDelete(null)}
                                className="w-full rounded-xl bg-gray-100 px-4 py-3 text-[15px] font-semibold text-gray-900 transition-all hover:bg-gray-200 active:scale-[0.98] dark:bg-white/10 dark:text-white dark:hover:bg-white/20"
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    )
}
