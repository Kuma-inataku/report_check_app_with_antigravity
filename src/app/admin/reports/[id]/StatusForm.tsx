'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';

interface StatusFormProps {
    reportId: string;
    initialStatus: string;
    initialComment: string | null;
}

export default function StatusForm({ reportId, initialStatus, initialComment }: StatusFormProps) {
    const router = useRouter();
    const [status, setStatus] = useState(initialStatus);
    const [comment, setComment] = useState(initialComment || '');
    const [loading, setLoading] = useState(false);

    const handleUpdate = async () => {
        setLoading(true);
        try {
            const res = await fetch(`/api/reports/${reportId}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status, adminComment: comment }),
            });
            if (res.ok) {
                router.refresh();
            } else {
                alert('Failed to update report');
            }
        } catch (error) {
            console.error(error);
            alert('Error updating report');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="bg-white p-6 shadow rounded-lg sticky top-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Review Action</h3>

            <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md border"
                >
                    <option value="PENDING">Pending</option>
                    <option value="REVIEWING">Reviewing</option>
                    <option value="APPROVED">Approved</option>
                    <option value="REJECTED">Rejected</option>
                </select>
            </div>

            <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">Admin Comment</label>
                <textarea
                    rows={4}
                    className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md border p-2"
                    placeholder="Enter notes for the worker..."
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                />
            </div>

            <button
                onClick={handleUpdate}
                disabled={loading}
                className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
            >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Update Report'}
            </button>
        </div>
    );
}
