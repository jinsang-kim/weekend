import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

// GET: 학생 목록 전체 조회
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const password = searchParams.get('password')

    if (password !== process.env.ADMIN_PASSWORD) {
      return NextResponse.json({ success: false, message: '비밀번호가 일치하지 않습니다.' }, { status: 401 })
    }

    const students = await prisma.student.findMany({
      orderBy: { id: 'asc' },
    })

    return NextResponse.json({ success: true, students })
  } catch (error) {
    console.error('Students API GET Error:', error)
    return NextResponse.json({ success: false, message: '서버 오류가 발생했습니다.' }, { status: 500 })
  }
}

// POST: 신규 학생 추가
export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { password, id, name } = body

    if (password !== process.env.ADMIN_PASSWORD) return NextResponse.json({ success: false }, { status: 401 })
    if (!id || !name) return NextResponse.json({ success: false, message: '학번과 이름을 모두 입력해주세요.' }, { status: 400 })

    const existing = await prisma.student.findUnique({ where: { id } })
    if (existing) {
      return NextResponse.json({ success: false, message: '이미 존재하는 학번입니다.' })
    }

    const student = await prisma.student.create({
      data: { id, name },
    })

    return NextResponse.json({ success: true, student })
  } catch (error) {
    console.error('Students API POST Error:', error)
    return NextResponse.json({ success: false, message: '서버 오류가 발생했습니다.' }, { status: 500 })
  }
}

// PUT: 학생 정보 수정
export async function PUT(request: Request) {
  try {
    const body = await request.json()
    const { password, id, name } = body

    if (password !== process.env.ADMIN_PASSWORD) return NextResponse.json({ success: false }, { status: 401 })
    if (!id || !name) return NextResponse.json({ success: false, message: '학번과 이름을 모두 입력해주세요.' }, { status: 400 })

    const student = await prisma.student.update({
      where: { id },
      data: { name },
    })

    return NextResponse.json({ success: true, student })
  } catch (error) {
    console.error('Students API PUT Error:', error)
    return NextResponse.json({ success: false, message: '해당 학번을 찾을 수 없거나 수정에 실패했습니다.' }, { status: 500 })
  }
}

// DELETE: 학생 삭제
export async function DELETE(request: Request) {
  try {
    const body = await request.json()
    const { password, id } = body

    if (password !== process.env.ADMIN_PASSWORD) return NextResponse.json({ success: false }, { status: 401 })
    if (!id) return NextResponse.json({ success: false, message: '학번을 입력해주세요.' }, { status: 400 })

    await prisma.student.delete({
      where: { id },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Students API DELETE Error:', error)
    return NextResponse.json({ success: false, message: '학생 삭제에 실패했습니다.' }, { status: 500 })
  }
}
