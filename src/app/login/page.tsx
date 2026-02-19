
'use client'

import { createClient } from '@/utils/supabase/client'
import { useState } from 'react'
import { Loader2 } from 'lucide-react'

export default function LoginPage() {
    const [loading, setLoading] = useState(false)

    const handleLogin = async () => {
        setLoading(true)
        const supabase = createClient()
        await supabase.auth.signInWithOAuth({
            provider: 'google',
            options: {
                redirectTo: `${location.origin}/auth/callback`,
            },
        })
    }

    return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-gray-50 dark:bg-black p-4 transition-colors duration-500">
            <div className="w-full max-w-[400px] space-y-8 rounded-3xl bg-white/80 dark:bg-[#1c1c1e]/80 p-10 shadow-2xl backdrop-blur-xl ring-1 ring-black/5 dark:ring-white/10">
                <div className="text-center space-y-2">
                    <h1 className="text-4xl font-semibold tracking-tight text-gray-900 dark:text-white">
                        Bookmarks
                    </h1>
                    <p className="text-[17px] text-gray-500 dark:text-gray-400">
                        Sign in to access your library
                    </p>
                </div>

                <button
                    onClick={handleLogin}
                    disabled={loading}
                    className="group relative flex w-full items-center justify-center gap-3 rounded-full bg-[#0071e3] px-6 py-4 text-[17px] font-medium text-white transition-all hover:bg-[#0077ed] hover:shadow-lg hover:shadow-blue-500/30 active:scale-[0.98] disabled:opacity-70 disabled:hover:scale-100 dark:bg-[#0071e3] dark:hover:bg-[#0077ed]"
                >
                    {loading ? (
                        <Loader2 className="h-5 w-5 animate-spin text-white" />
                    ) : (
                        <svg className="h-5 w-5 fill-current" viewBox="0 0 24 24">
                            <path
                                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                                fill="currentColor"
                            />
                            <path
                                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                                fill="currentColor"
                            />
                            <path
                                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                                fill="currentColor"
                            />
                            <path
                                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                                fill="currentColor"
                            />
                        </svg>
                    )}
                    <span>Continue with Google</span>
                </button>

                <div className="mt-8 text-center text-xs text-gray-400">
                    Protected by reCAPTCHA and Subject to the Google Privacy Policy and Terms of Service.
                </div>
            </div>
        </div>
    )
}
