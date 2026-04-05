import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  const students = [
    { id: '10101', name: '김철수' },
    { id: '10102', name: '이영희' },
    { id: '10103', name: '박지민' },
    { id: '10104', name: '최동원' },
    { id: '10105', name: '홍길동' },
  ]

  for (const s of students) {
    await prisma.student.upsert({
      where: { id: s.id },
      update: {},
      create: s,
    })
  }
  console.log('Seeding finished.');
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
