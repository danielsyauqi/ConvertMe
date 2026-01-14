export interface Job {
    id: string;
    status: "pending" | "processing" | "completed" | "failed";
    inputs: string[];
    output_path: string;
    converter_id: string;
    error?: string;
    progress?: number; // 0-100
}

export interface Converter {
    id: string;
    group: string;
    name: string;
    description: string;
    engine: string;
    // content_template not needed in frontend
    inputs: string[];
    output: string;
}
