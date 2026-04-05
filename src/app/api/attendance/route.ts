import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { formatInTimeZone } from 'date-fns-tz'

const TIMEZONE = 'Asia/Seoul'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { action, studentId } = body

    if (!action || !studentId || (action !== 'check-in' && action !== 'check-out')) {
      return NextResponse.json({ success: false, message: '잘못된 요청입니다.' }, { status: 400 })
    }

    const student = await prisma.student.findUnique({
      where: { id: studentId },
    })

    if (!student) {
      return NextResponse.json({ success: false, message: '등록되지 않은 학번입니다' })
    }

    const now = new Date()
    const dateStr = formatInTimeZone(now, TIMEZONE, 'yyyy-MM-dd')

    const existingRecord = await prisma.attendance.findFirst({
      where: {
        date: dateStr,
        studentId: studentId,
      },
    })

    if (action === 'check-in') {
      if (existingRecord) {
        return NextResponse.json({ success: false, message: '이미 등교 처리되었습니다' })
      }

      await prisma.attendance.create({
        data: {
          date: dateStr,
          studentId: studentId,
          checkIn: now,
        },
      })

      return NextResponse.json({
        success: true,
        message: `${student.name} 학생, 등교 기록이 완료되었습니다`,
      })
    } else if (action === 'check-out') {
      if (!existingRecord) {
        return NextResponse.json({ success: false, message: '등교 기록이 없습니다. 먼저 등교를 기록해주세요' })
      }

      await prisma.attendance.update({
        where: { id: existingRecord.id },
        data: { checkOut: now },
      })

      return NextResponse.json({
        success: true,
        message: `${student.name} 학생, 하교 기록이 완료되었습니다`,
      })
    }
  } catch (error) {
    console.error('Attendance API Error:', error)
    return NextResponse.json({ success: false, message: '서버 오류가 발생했습니다.' }, { status: 500 })
  }
}
