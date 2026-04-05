'use client'

import React, { useState } from 'react'
import { LogIn, LogOut, Loader2, CheckCircle2, AlertCircle } from 'lucide-react'

type ActionType = 'check-in' | 'check-out' | null

interface ResponseData {
  success: boolean;
  message: string;
}

export default function StudentClient() {
  const [action, setAction] = useState<ActionType>(null)
  const [studentId, setStudentId] = useState('')
  const [loading, setLoading] = useState(false)
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setFeedback(null)

    if (!action) {
      setFeedback({ type: 'error', message: '등교 또는 하교를 선택해주세요.' })
      return
    }

    if (!studentId || studentId.trim().length !== 5) {
      setFeedback({ type: 'error', message: '5자리 학번을 정확히 입력해주세요.' })
      return
    }

    setLoading(true)
    try {
      const res = await fetch('/api/attendance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, studentId: studentId.trim() }),
      })

      const data: ResponseData = await res.json()

      if (data.success) {
        setFeedback({ type: 'success', message: data.message })
        setStudentId('') // Reset input on success
        setAction(null)  // Reset selection
      } else {
        setFeedback({ type: 'error', message: data.message })
      }
    } catch (err) {
      console.error(err)
      setFeedback({ type: 'error', message: '서버와 통신하는 데 문제가 발생했습니다.' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="w-full max-w-md mx-auto relative z-10 glass-card rounded-3xl p-6 sm:p-10 transition-all duration-500 hover:shadow-[0_20px_40px_rgb(0,0,0,0.08)]">
      
      {/* Top Banner */}
      <div className="mb-10 text-center">
        <div className="inline-flex items-center justify-center space-x-2 bg-indigo-50 text-indigo-700 px-4 py-2 rounded-full mb-4 text-sm font-semibold shadow-sm border border-indigo-100">
          <AlertCircle className="w-4 h-4" />
          <span>학번 입력 형식: 10203 (1학년 2반 3번)</span>
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
          출결 기록
        </h1>
        <p className="text-slate-500 mt-2 font-medium">당신의 상태를 선택하고 학번을 입력하세요</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Action Selection Cards */}
        <div className="grid grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() => { setAction('check-in'); setFeedback(null); }}
            className={`
              relative flex flex-col items-center justify-center p-6 rounded-2xl transition-all duration-300
              ${action === 'check-in' 
                ? 'bg-emerald-50 border-2 border-emerald-500 text-emerald-700 shadow-md transform -translate-y-1' 
                : 'bg-white border-2 border-slate-100 text-slate-500 hover:bg-slate-50 hover:border-slate-200'}
            `}
          >
            <LogIn className={`w-8 h-8 mb-3 ${action === 'check-in' ? 'text-emerald-500' : 'text-slate-400'}`} />
            <span className="font-bold text-lg">등교</span>
            {action === 'check-in' && (
              <span className="absolute top-3 right-3 flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => { setAction('check-out'); setFeedback(null); }}
            className={`
              relative flex flex-col items-center justify-center p-6 rounded-2xl transition-all duration-300
              ${action === 'check-out' 
                ? 'bg-rose-50 border-2 border-rose-500 text-rose-700 shadow-md transform -translate-y-1' 
                : 'bg-white border-2 border-slate-100 text-slate-500 hover:bg-slate-50 hover:border-slate-200'}
            `}
          >
            <LogOut className={`w-8 h-8 mb-3 ${action === 'check-out' ? 'text-rose-500' : 'text-slate-400'}`} />
            <span className="font-bold text-lg">하교</span>
            {action === 'check-out' && (
              <span className="absolute top-3 right-3 flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-rose-500"></span>
              </span>
            )}
          </button>
        </div>

        {/* Input Form */}
        <div className="space-y-3">
          <label htmlFor="studentId" className="block text-sm font-semibold text-slate-700 ml-1">
            학번 (5자리)
          </label>
          <input
            id="studentId"
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={5}
            value={studentId}
            onChange={(e) => setStudentId(e.target.value.replace(/[^0-9]/g, ''))}
            disabled={!action}
            placeholder={action ? "예: 10101" : "먼저 상태를 선택하세요"}
            className="w-full text-center text-3xl tracking-widest font-bold py-4 px-6 rounded-2xl border border-slate-200 bg-white placeholder:text-slate-300 focus:outline-none focus:ring-4 focus:ring-indigo-100 focus:border-indigo-400 transition-all disabled:opacity-50 disabled:bg-slate-50 disabled:cursor-not-allowed"
          />
        </div>

        {/* Feedback Messages */}
        {feedback && (
          <div className={`p-4 rounded-xl flex items-start space-x-3 animate-in fade-in slide-in-from-bottom-2 ${
            feedback.type === 'success' ? 'bg-emerald-50 text-emerald-800 border border-emerald-100' : 'bg-rose-50 text-rose-800 border border-rose-100'
          }`}>
            {feedback.type === 'success' ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-500 mt-0.5 flex-shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 text-rose-500 mt-0.5 flex-shrink-0" />
            )}
            <p className="text-sm font-medium leading-relaxed">{feedback.message}</p>
          </div>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          disabled={!action || studentId.length !== 5 || loading}
          className="w-full relative group overflow-hidden rounded-2xl bg-slate-900 px-8 py-4 font-bold text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-800 active:scale-[0.98]"
        >
          <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out"></div>
          <span className="relative flex items-center justify-center text-lg">
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 mr-3 animate-spin" />
                처리중...
              </>
            ) : (
              '기록 완료'
            )}
          </span>
        </button>
      </form>
    </div>
  )
}
