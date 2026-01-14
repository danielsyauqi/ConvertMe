import React from "react";
import { Job } from "../types";
import { FileVideo, CheckCircle2, Clock, XCircle, Loader2 } from "lucide-react";
import clsx from "clsx";

interface JobQueueProps {
    jobs: Job[];
    onCancelJob?: (jobId: string) => void;
}

export const JobQueue: React.FC<JobQueueProps> = ({ jobs, onCancelJob }) => {
    if (jobs.length === 0) {
        return (
            <div className="text-center py-12 text-gray-400">
                No jobs in queue
            </div>
        );
    }

    return (
        <div className="border border-gray-200 dark:border-gray-800 rounded-lg overflow-hidden bg-white dark:bg-gray-900 shadow-sm">
            <table className="w-full text-left text-sm">
                <thead className="bg-gray-50 dark:bg-gray-800/50 border-b border-gray-200 dark:border-gray-800">
                    <tr>
                        <th className="px-4 py-2 font-medium text-gray-500 dark:text-gray-400 w-8"></th>
                        <th className="px-4 py-2 font-medium text-gray-500 dark:text-gray-400">File</th>
                        <th className="px-4 py-2 font-medium text-gray-500 dark:text-gray-400 w-32">Status</th>
                        <th className="px-4 py-2 font-medium text-gray-500 dark:text-gray-400 w-24">Progress</th>
                        <th className="px-4 py-2 font-medium text-gray-500 dark:text-gray-400 w-20 text-right">Action</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                    {jobs.map((job) => (
                        <tr key={job.id} className="group hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                            <td className="px-4 py-2 text-gray-400">
                                <FileVideo className="w-4 h-4" />
                            </td>
                            <td className="px-4 py-2 font-medium text-gray-900 dark:text-gray-200 truncate max-w-[200px]" title={job.inputs.join(", ")}>
                                {job.inputs[0].split(/[\\/]/).pop()}
                                {job.inputs.length > 1 && (
                                    <span className="text-gray-500 text-xs ml-1">+{job.inputs.length - 1} more</span>
                                )}
                                <div className="text-xs text-gray-400 font-normal">{job.converter_id}</div>
                            </td>
                            <td className="px-4 py-2">
                                <StatusBadge status={job.status} />
                            </td>
                            <td className="px-4 py-2">
                                {job.status === "processing" ? (
                                    <div className="w-full bg-gray-100 dark:bg-gray-700 rounded-full h-1.5 overflow-hidden">
                                        <div
                                            className="bg-blue-600 h-1.5 rounded-full transition-all duration-300"
                                            style={{ width: `${job.progress || 0}%` }}
                                        />
                                    </div>
                                ) : (
                                    <span className="text-xs text-gray-400">-</span>
                                )}
                            </td>
                            <td className="px-4 py-2 text-right">
                                {(job.status === "processing" || job.status === "pending") && (
                                    <button
                                        onClick={() => onCancelJob?.(job.id)}
                                        className="text-gray-400 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                                        title="Cancel"
                                    >
                                        <XCircle className="w-4 h-4" />
                                    </button>
                                )}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

const StatusBadge: React.FC<{ status: Job["status"] }> = ({ status }) => {
    const config = {
        pending: { icon: Clock, className: "text-amber-600 bg-amber-50 dark:bg-amber-900/20" },
        processing: { icon: Loader2, className: "text-blue-600 bg-blue-50 dark:bg-blue-900/20 animate-spin" },
        completed: { icon: CheckCircle2, className: "text-green-600 bg-green-50 dark:bg-green-900/20" },
        failed: { icon: XCircle, className: "text-red-600 bg-red-50 dark:bg-red-900/20" },
    };

    const { icon: Icon, className } = config[status];

    return (
        <span className={clsx("inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium", className)}>
            {status === 'processing' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Icon className="w-3.5 h-3.5" />}
            <span className="capitalize">{status}</span>
        </span>
    );
};
