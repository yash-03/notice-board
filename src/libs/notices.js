import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
const connectionString = `${process.env.DATABASE_URL}`;
const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

export async function getAllNotices() {
    return await prisma.$queryRaw`
        SELECT * FROM "Notice"
        ORDER BY 
            CASE priority
                WHEN 'Urgent' THEN 1
                WHEN 'Normal' THEN 2
                ELSE 3
            END ASC,
            "publishDate" DESC;
    `;
}

export async function addNotice(notice) {
    return await prisma.notice.create({
        data: notice,
    });
}

export async function updateNotice(id, notice) {
    const { id: _, ...dataWithoutId } = notice;
    return await prisma.notice.update({
        where: { id },
        data: dataWithoutId,
    });
}

export async function deleteNotice(id) {
    return await prisma.notice.delete({
        where: { id },
    });
}