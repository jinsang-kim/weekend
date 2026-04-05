import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const date = searchParams.get('date')
    const password = searchParams.get('password')

    if (password !== process.env.ADMIN_PASSWORD) {
      return NextResponse.json({ success: false, message: '비밀번호가 일치하지 않습니다.' }, { status: 401 })
    }

    const whereClause: Record<string, string> = {}
    if (date) {
      whereClause.date = date
    }

    const records = await prisma.attendance.findMany({
      where: whereClause,
      include: {
        student: true,
      },
      orderBy: [
        { date: 'desc' },
        { checkIn: 'desc' },
      ],
    })

    return NextResponse.json({ success: true, records })
  } catch (error) {
    console.error('Admin API Error:', error)
    return NextResponse.json({ success: false, message: '서버 오류가 발생했습니다.' }, { status: 500 })
  }
}
