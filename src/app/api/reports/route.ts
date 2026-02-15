import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { saveFile } from '@/lib/storage';

export async function POST(request: Request) {
    try {
        const formData = await request.formData();
        const file = formData.get('file') as File;
        const reportDateStr = formData.get('reportDate') as string;
        const propertyName = formData.get('propertyName') as string;

        // In a real app, we would get the user from the session.
        // For this prototype, we'll try to find the worker or use a fallback.
        // We can also accept workerId from the form if we build a user picker.
        let workerId = formData.get('workerId') as string;

        if (!workerId) {
            const worker = await prisma.user.findFirst({ where: { role: 'WORKER' } });
            if (worker) {
                workerId = worker.id;
            } else {
                return NextResponse.json({ error: 'No worker user found in DB' }, { status: 400 });
            }
        }

        if (!file) {
            return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
        }

        const fileUrl = await saveFile(file);
        const reportDate = reportDateStr ? new Date(reportDateStr) : new Date();

        const report = await prisma.report.create({
            data: {
                fileUrl,
                reportDate,
                propertyName: propertyName || 'Unknown Property',
                workerId,
                status: 'PENDING',
            },
        });

        return NextResponse.json(report);
    } catch (error) {
        console.error('Upload Error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const status = searchParams.get('status');

        const where: any = {};
        if (status) {
            where.status = status;
        }

        const reports = await prisma.report.findMany({
            where,
            include: {
                worker: {
                    select: { name: true, email: true },
                },
            },
            orderBy: {
                createdAt: 'desc',
            },
        });

        return NextResponse.json(reports);
    } catch (error) {
        console.error('Fetch Error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
