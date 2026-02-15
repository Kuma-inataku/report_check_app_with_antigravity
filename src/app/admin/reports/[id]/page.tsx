import Link from 'next/link';
import prisma from '@/lib/prisma';
import StatusForm from './StatusForm';
import { ArrowLeft, Calendar, User, FileText } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function ReportDetailPage(
    // Next.js 15+ params are promises.
    // Using generic props type to handle potential async params access
    props: { params: Promise<{ id: string }> }
) {
    const params = await props.params;
    const { id } = params;

    const report = await prisma.report.findUnique({
        where: { id },
        include: {
            worker: true,
        },
    });

    if (!report) {
        return <div>Report not found</div>;
    }

    return (
        <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto">
                <div className="mb-6">
                    <Link href="/admin" className="inline-flex items-center text-sm text-gray-500 hover:text-gray-700">
                        <ArrowLeft className="w-4 h-4 mr-1" /> Back to Dashboard
                    </Link>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Main Content (PDF Viewer) */}
                    <div className="lg:col-span-2 space-y-6">
                        <div className="bg-white shadow overflow-hidden sm:rounded-lg">
                            <div className="px-4 py-5 sm:px-6">
                                <h3 className="text-lg leading-6 font-medium text-gray-900">
                                    {report.propertyName}
                                </h3>
                                <p className="mt-1 max-w-2xl text-sm text-gray-500">
                                    Submitted on {new Date(report.createdAt).toLocaleString()}
                                </p>
                            </div>
                            <div className="border-t border-gray-200">
                                {/* PDF Viewer using object tag or iframe */}
                                <div className="w-full h-[800px] bg-gray-100 flex items-center justify-center">
                                    {report.fileUrl ? (
                                        <iframe
                                            src={report.fileUrl}
                                            className="w-full h-full"
                                            title="Report PDF"
                                        />
                                    ) : (
                                        <p className="text-gray-500">No PDF available</p>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Sidebar (Metadata & Actions) */}
                    <div className="lg:col-span-1 space-y-6">
                        <div className="bg-white shadow rounded-lg p-6">
                            <h4 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-4">Details</h4>
                            <div className="space-y-4">
                                <div className="flex items-start">
                                    <User className="w-5 h-5 text-gray-400 mr-3 mt-0.5" />
                                    <div>
                                        <p className="text-sm font-medium text-gray-900">Worker</p>
                                        <p className="text-sm text-gray-500">{report.worker.name}</p>
                                        <p className="text-xs text-gray-400">{report.worker.email}</p>
                                    </div>
                                </div>
                                <div className="flex items-start">
                                    <Calendar className="w-5 h-5 text-gray-400 mr-3 mt-0.5" />
                                    <div>
                                        <p className="text-sm font-medium text-gray-900">Report Date</p>
                                        <p className="text-sm text-gray-500">{new Date(report.reportDate).toLocaleDateString()}</p>
                                    </div>
                                </div>
                                <div className="flex items-start">
                                    <FileText className="w-5 h-5 text-gray-400 mr-3 mt-0.5" />
                                    <div>
                                        <p className="text-sm font-medium text-gray-900">File</p>
                                        <a href={report.fileUrl} target="_blank" rel="noopener noreferrer" className="text-sm text-indigo-600 hover:text-indigo-500 truncate block max-w-[200px]">
                                            Download PDF
                                        </a>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <StatusForm
                            reportId={report.id}
                            initialStatus={report.status}
                            initialComment={report.adminComment}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}
