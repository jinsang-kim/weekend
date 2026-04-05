'use client'

import { useState, useEffect } from 'react'
import { toZonedTime } from 'date-fns-tz'
import { format, subDays, addDays } from 'date-fns'
import { Lock, LogIn, LogOut, Loader2, ChevronLeft, ChevronRight, Calendar as CalendarIcon, Users, UserPlus, Pencil, Trash2 } from 'lucide-react'

interface Student {
  id: string
  name: string
}

interface AttendanceRecord {
  id: number
  date: string
  studentId: string
  checkIn: string
  checkOut: string | null
  student: Student
}

const TIMEZONE = 'Asia/Seoul'

export default function AdminPage() {
  const [password, setPassword] = useState('')
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [activeTab, setActiveTab] = useState<'attendance' | 'students'>('attendance')
  
  // Attendance State
  const [records, setRecords] = useState<AttendanceRecord[]>([])
  const [loadingRecords, setLoadingRecords] = useState(false)
  const [selectedDate, setSelectedDate] = useState(() => {
    const zonedDate = toZonedTime(new Date(), TIMEZONE)
    return format(zonedDate, 'yyyy-MM-dd')
  })

  // Students State
  const [students, setStudents] = useState<Student[]>([])
  const [loadingStudents, setLoadingStudents] = useState(false)
  const [studentForm, setStudentForm] = useState<{ id: string, name: string }>({ id: '', name: '' })
  const [editingId, setEditingId] = useState<string | null>(null)
  const [submittingStudent, setSubmittingStudent] = useState(false)

  useEffect(() => {
    if (isAuthenticated) {
      if (activeTab === 'attendance') fetchRecords()
      if (activeTab === 'students') fetchStudents()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedDate, isAuthenticated, activeTab])

  // --- Fetching Logic ---
  const fetchRecords = async () => {
    setLoadingRecords(true)
    try {
      const res = await fetch(`/api/admin?date=${selectedDate}&password=${encodeURIComponent(password)}`)
      const data = await res.json()
      if (data.success) {
        setRecords(data.records)
      } else if (res.status === 401) {
        setIsAuthenticated(false)
        alert('비밀번호가 올바르지 않습니다.')
      }
    } catch (e) {
      console.error(e)
    } finally {
      setLoadingRecords(false)
    }
  }

  const fetchStudents = async () => {
    setLoadingStudents(true)
    try {
      const res = await fetch(`/api/admin/students?password=${encodeURIComponent(password)}`)
      const data = await res.json()
      if (data.success) {
        setStudents(data.students)
      }
    } catch (e) {
      console.error(e)
    } finally {
      setLoadingStudents(false)
    }
  }

  // --- Student Management Logic ---
  const handleSaveStudent = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!studentForm.id || !studentForm.name) return
    setSubmittingStudent(true)
    
    try {
      const method = editingId ? 'PUT' : 'POST'
      const res = await fetch('/api/admin/students', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password, id: studentForm.id, name: studentForm.name })
      })
      const data = await res.json()

      if (data.success) {
        setStudentForm({ id: '', name: '' })
        setEditingId(null)
        fetchStudents()
      } else {
        alert(data.message)
      }
    } catch (error) {
      console.error(error)
      alert('저장 중 오류가 발생했습니다.')
    } finally {
      setSubmittingStudent(false)
    }
  }

  const handleDeleteStudent = async (id: string) => {
    if (!confirm('정말 이 학생을 삭제하시겠습니까? 관련 출결 기록도 모두 삭제될 수 있습니다.')) return
    
    try {
      const res = await fetch('/api/admin/students', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password, id })
      })
      const data = await res.json()
      
      if (data.success) {
        fetchStudents()
      } else {
        alert(data.message)
      }
    } catch (error) {
      console.error(error)
      alert('삭제 중 오류가 발생했습니다.')
    }
  }

  const startEditStudent = (student: Student) => {
    setEditingId(student.id)
    setStudentForm({ id: student.id, name: student.name })
  }

  const cancelEdit = () => {
    setEditingId(null)
    setStudentForm({ id: '', name: '' })
  }

  // --- Utility Logic ---
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault()
    if (password) setIsAuthenticated(true)
  }

  const changeDate = (days: number) => {
    const currentDate = new Date(selectedDate)
    const newDate = days > 0 ? addDays(currentDate, days) : subDays(currentDate, Math.abs(days))
    setSelectedDate(format(newDate, 'yyyy-MM-dd'))
  }

  const formatTime = (isoString: string | null) => {
    if (!isoString) return null
    const zonedDate = toZonedTime(new Date(isoString), TIMEZONE)
    return format(zonedDate, 'HH:mm')
  }

  const calculateDuration = (checkIn: string, checkOut: string | null) => {
    if (!checkOut) return '-'
    const start = new Date(checkIn).getTime()
    const end = new Date(checkOut).getTime()
    const diffMs = end - start
    const hours = Math.floor(diffMs / (1000 * 60 * 60))
    const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60))
    return `${hours}시간 ${minutes}분`
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="max-w-md w-full glass-card p-8 rounded-3xl text-center shadow-lg">
          <div className="w-16 h-16 bg-indigo-100 text-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <Lock className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-bold mb-2">관리자 페이지</h1>
          <p className="text-slate-500 mb-8">접근하려면 비밀번호를 입력해주세요.</p>
          <form onSubmit={handleLogin} className="space-y-4">
            <input
              type="password"
              placeholder="비밀번호"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-slate-50"
            />
            <button
              type="submit"
              className="w-full bg-slate-900 text-white rounded-xl py-3 font-semibold hover:bg-slate-800 transition-colors"
            >
              입장하기
            </button>
          </form>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen p-4 sm:p-8 md:p-12 pb-24">
      <div className="max-w-5xl mx-auto space-y-8">
        
        {/* Header & Tabs */}
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900">관리자 대시보드</h1>
          
          <div className="flex space-x-2 mt-6 p-1 bg-slate-200/50 rounded-2xl w-max">
            <button
              onClick={() => setActiveTab('attendance')}
              className={`flex items-center px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${
                activeTab === 'attendance' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <CalendarIcon className="w-4 h-4 mr-2" />
              출결 기록
            </button>
            <button
              onClick={() => setActiveTab('students')}
              className={`flex items-center px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${
                activeTab === 'students' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <Users className="w-4 h-4 mr-2" />
              학생 관리
            </button>
          </div>
        </div>

        {/* Tab Content: Attendance */}
        {activeTab === 'attendance' && (
          <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center">
              <h2 className="text-xl font-bold text-slate-800">지정된 주말의 출결 요약</h2>
              <div className="flex items-center space-x-2 bg-white rounded-xl p-1 shadow-sm border border-slate-100 mt-3 sm:mt-0">
                <button onClick={() => changeDate(-1)} className="p-2 hover:bg-slate-50 rounded-lg text-slate-400 transition">
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <div className="flex items-center justify-center px-4 py-2 font-semibold text-slate-700 min-w-[140px]">
                  <CalendarIcon className="w-4 h-4 mr-2 text-indigo-500" />
                  {selectedDate}
                </div>
                <button onClick={() => changeDate(1)} className="p-2 hover:bg-slate-50 rounded-lg text-slate-400 transition">
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 text-sm">
                      <th className="py-4 px-6 font-semibold">학번</th>
                      <th className="py-4 px-6 font-semibold">이름</th>
                      <th className="py-4 px-6 font-semibold">등교시각</th>
                      <th className="py-4 px-6 font-semibold">하교시각</th>
                      <th className="py-4 px-6 font-semibold">체류시간</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {loadingRecords ? (
                      <tr>
                        <td colSpan={5} className="py-12 text-center text-slate-400">
                          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-3 text-indigo-400" />
                          데이터를 불러오는 중입니다...
                        </td>
                      </tr>
                    ) : records.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-12 text-center text-slate-400">
                          해당 날짜의 출결 데이터가 없습니다.
                        </td>
                      </tr>
                    ) : (
                      records.map((record) => (
                        <tr key={record.id} className="hover:bg-slate-50/50 transition-colors">
                          <td className="py-4 px-6 font-medium text-slate-900">{record.studentId}</td>
                          <td className="py-4 px-6 font-semibold text-indigo-600">{record.student.name}</td>
                          <td className="py-4 px-6">
                            <div className="flex items-center text-slate-600">
                              <LogIn className="w-4 h-4 mr-2 text-emerald-500" />
                              {formatTime(record.checkIn)}
                            </div>
                          </td>
                          <td className="py-4 px-6">
                            {record.checkOut ? (
                              <div className="flex items-center text-slate-600">
                                <LogOut className="w-4 h-4 mr-2 text-rose-400" />
                                {formatTime(record.checkOut)}
                              </div>
                            ) : (
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-100 text-rose-800">
                                미하교
                              </span>
                            )}
                          </td>
                          <td className="py-4 px-6 font-medium">
                            {calculateDuration(record.checkIn, record.checkOut)}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Tab Content: Students */}
        {activeTab === 'students' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-in fade-in slide-in-from-bottom-2">
            
            {/* Student Registration Form */}
            <div className="md:col-span-1">
              <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 sticky top-6">
                <div className="flex items-center space-x-3 mb-6">
                  <div className="bg-emerald-100 p-2 rounded-xl text-emerald-600">
                    <UserPlus className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-bold">
                    {editingId ? '학생 정보 수정' : '새 학생 등록'}
                  </h3>
                </div>
                
                <form onSubmit={handleSaveStudent} className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-slate-600 mb-1">학번 (5자리)</label>
                    <input
                      type="text"
                      maxLength={5}
                      required
                      disabled={!!editingId} // Cannot edit ID after creation
                      value={studentForm.id}
                      onChange={(e) => setStudentForm({ ...studentForm, id: e.target.value.replace(/[^0-9]/g, '') })}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-slate-50 disabled:opacity-50"
                      placeholder="예: 10101"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-600 mb-1">이름</label>
                    <input
                      type="text"
                      required
                      value={studentForm.name}
                      onChange={(e) => setStudentForm({ ...studentForm, name: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      placeholder="예: 홍길동"
                    />
                  </div>
                  
                  <div className="pt-2 flex space-x-2">
                    <button
                      type="submit"
                      disabled={submittingStudent}
                      className="flex-1 bg-emerald-600 text-white rounded-xl py-3 font-semibold hover:bg-emerald-700 transition flex items-center justify-center"
                    >
                      {submittingStudent ? <Loader2 className="w-5 h-5 animate-spin" /> : (editingId ? '수정 완료' : '등록하기')}
                    </button>
                    {editingId && (
                      <button
                        type="button"
                        onClick={cancelEdit}
                        className="bg-slate-100 text-slate-600 rounded-xl px-4 font-semibold hover:bg-slate-200 transition"
                      >
                        취소
                      </button>
                    )}
                  </div>
                </form>
              </div>
            </div>

            {/* Students List */}
            <div className="md:col-span-2">
              <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 text-sm">
                        <th className="py-4 px-6 font-semibold">학번</th>
                        <th className="py-4 px-6 font-semibold">이름</th>
                        <th className="py-4 px-6 font-semibold text-right">관리</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {loadingStudents ? (
                        <tr>
                          <td colSpan={3} className="py-12 text-center text-slate-400">
                            <Loader2 className="w-8 h-8 animate-spin mx-auto mb-3 text-emerald-400" />
                            목록을 불러오는 중입니다...
                          </td>
                        </tr>
                      ) : students.length === 0 ? (
                        <tr>
                          <td colSpan={3} className="py-12 text-center text-slate-400">
                            등록된 학생이 없습니다.
                          </td>
                        </tr>
                      ) : (
                        students.map((student) => (
                          <tr key={student.id} className="hover:bg-slate-50/50 transition flex flex-row items-center sm:table-row">
                            <td className="py-4 px-6 font-medium text-slate-900 w-1/3">{student.id}</td>
                            <td className="py-4 px-6 font-semibold text-emerald-600 w-1/3">{student.name}</td>
                            <td className="py-4 px-6 text-right w-1/3">
                              <div className="flex justify-end space-x-2">
                                <button
                                  onClick={() => startEditStudent(student)}
                                  className="p-2 text-slate-400 hover:bg-indigo-50 hover:text-indigo-600 rounded-lg transition"
                                  title="수정"
                                >
                                  <Pencil className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => handleDeleteStudent(student.id)}
                                  className="p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600 rounded-lg transition"
                                  title="삭제"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

          </div>
        )}

      </div>
    </div>
  )
}
