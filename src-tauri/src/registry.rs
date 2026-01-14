use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Converter {
    pub id: String,
    pub group: String, // "Video", "Audio", "PDF", "Images"
    pub name: String,
    pub description: String,
    pub engine: String, // "ffmpeg", "imagemagick", "poppler", "generic"
    pub command_template: String,
    pub inputs: Vec<String>,
    pub output: String,
}

pub fn get_default_registry() -> Vec<Converter> {
    vec![
        // --- 1. PDF Workflows ---
        Converter {
            id: "imgs-to-pdf".to_string(),
            group: "PDF Tools".to_string(),
            name: "Images to PDF".to_string(),
            description: "Combine multiple images into one PDF".to_string(),
            engine: "imagemagick".to_string(),
            command_template: "magick {input_files} \"{output}\"".to_string(),
            inputs: vec!["jpg".to_string(), "png".to_string(), "jpeg".to_string(), "webp".to_string()],
            output: "pdf".to_string(),
        },
        Converter {
            id: "pdf-to-jpg".to_string(),
            group: "PDF Tools".to_string(),
            name: "PDF to JPG".to_string(),
            description: "Convert pages to JPG images".to_string(),
            engine: "imagemagick".to_string(),
            command_template: "magick -density 300 -quality 100 \"{input}\" \"{output_dir}/{filename}-%03d.jpg\"".to_string(),
            inputs: vec!["pdf".to_string()],
            output: "jpg".to_string(),
        },
        Converter {
            id: "pdf-to-png".to_string(),
            group: "PDF Tools".to_string(),
            name: "PDF to PNG".to_string(),
            description: "Convert pages to PNG images".to_string(),
            engine: "imagemagick".to_string(),
            command_template: "magick -density 300 \"{input}\" \"{output_dir}/{filename}-%03d.png\"".to_string(),
            inputs: vec!["pdf".to_string()],
            output: "png".to_string(),
        },
        
        // --- 2. Images & HEIC ---
        Converter {
            id: "heic-to-jpg".to_string(),
            group: "Images".to_string(),
            name: "HEIC to JPG".to_string(),
            description: "Convert iPhone photos to JPG".to_string(),
            engine: "imagemagick".to_string(),
            command_template: "magick \"{input}\" \"{output}\"".to_string(),
            inputs: vec!["heic".to_string()],
            output: "jpg".to_string(),
        },
        Converter {
            id: "heic-to-png".to_string(),
            group: "Images".to_string(),
            name: "HEIC to PNG".to_string(),
            description: "Convert iPhone photos to PNG".to_string(),
            engine: "imagemagick".to_string(),
            command_template: "magick \"{input}\" \"{output}\"".to_string(),
            inputs: vec!["heic".to_string()],
            output: "png".to_string(),
        },
        Converter {
            id: "img-jpg-to-png".to_string(),
            group: "Images".to_string(),
            name: "JPG to PNG".to_string(),
            description: "Convert JPG to Transparent PNG".to_string(),
            engine: "imagemagick".to_string(),
            command_template: "magick \"{input}\" \"{output}\"".to_string(),
            inputs: vec!["jpg".to_string(), "jpeg".to_string()],
            output: "png".to_string(),
        },
        Converter {
            id: "img-png-to-jpg".to_string(),
            group: "Images".to_string(),
            name: "PNG to JPG".to_string(),
            description: "Convert PNG to JPG".to_string(),
            engine: "imagemagick".to_string(),
            command_template: "magick \"{input}\" -background white -flatten \"{output}\"".to_string(), // Flatten alpha
            inputs: vec!["png".to_string()],
            output: "jpg".to_string(),
        },

        // --- 3. Audio Tools ---
        Converter {
            id: "video-to-mp3".to_string(),
            group: "Audio".to_string(),
            name: "Extract Audio (MP3)".to_string(),
            description: "Extract sound from video".to_string(),
            engine: "ffmpeg".to_string(),
            command_template: "ffmpeg -i \"{input}\" -vn -acodec libmp3lame -q:a 2 \"{output}\"".to_string(),
            inputs: vec!["mp4".to_string(), "mov".to_string(), "avi".to_string(), "mkv".to_string(), "webm".to_string()],
            output: "mp3".to_string(),
        },
        Converter {
            id: "audio-wav-to-mp3".to_string(),
            group: "Audio".to_string(),
            name: "WAV to MP3".to_string(),
            description: "Convert WAV to MP3".to_string(),
            engine: "ffmpeg".to_string(),
            command_template: "ffmpeg -i \"{input}\" -acodec libmp3lame -q:a 2 \"{output}\"".to_string(),
            inputs: vec!["wav".to_string()],
            output: "mp3".to_string(),
        },
        Converter {
            id: "audio-mp3-to-wav".to_string(),
            group: "Audio".to_string(),
            name: "MP3 to WAV".to_string(),
            description: "Convert MP3 to WAV".to_string(),
            engine: "ffmpeg".to_string(),
            command_template: "ffmpeg -i \"{input}\" \"{output}\"".to_string(),
            inputs: vec!["mp3".to_string(), "m4a".to_string()],
            output: "wav".to_string(),
        },
        Converter {
            id: "audio-m4a-to-mp3".to_string(),
            group: "Audio".to_string(),
            name: "M4A to MP3".to_string(),
            description: "Convert Apple Audio to MP3".to_string(),
            engine: "ffmpeg".to_string(),
            command_template: "ffmpeg -i \"{input}\" -acodec libmp3lame -q:a 2 \"{output}\"".to_string(),
            inputs: vec!["m4a".to_string()],
            output: "mp3".to_string(),
        },

        // --- 4. Video Optimization ---
        Converter {
            id: "video-to-mp4".to_string(),
            group: "Video".to_string(),
            name: "Convert to MP4".to_string(),
            description: "Standard compatibility format".to_string(),
            engine: "ffmpeg".to_string(),
             command_template: "ffmpeg -i \"{input}\" -vcodec libx264 -crf 23 -preset medium -acodec aac \"{output}\"".to_string(),
            inputs: vec!["mov".to_string(), "avi".to_string(), "mkv".to_string(), "webm".to_string()],
            output: "mp4".to_string(),
        },
         Converter {
            id: "video-to-webm".to_string(),
            group: "Video".to_string(),
            name: "Convert to WebM".to_string(),
            description: "Web-ready video format".to_string(),
            engine: "ffmpeg".to_string(),
             command_template: "ffmpeg -i \"{input}\" -c:v libvpx-vp9 -crf 30 -b:v 0 -b:a 128k -c:a libopus \"{output}\"".to_string(),
            inputs: vec!["mp4".to_string(), "mov".to_string()],
            output: "webm".to_string(),
        },
        Converter {
            id: "video-compress-whatsapp".to_string(),
            group: "Video".to_string(),
            name: "Compress for WhatsApp".to_string(),
            description: "720p H.264 (Compatible & Small)".to_string(),
            engine: "ffmpeg".to_string(),
            command_template: "ffmpeg -i \"{input}\" -vcodec libx264 -crf 28 -preset fast -vf scale=-2:720 -acodec aac \"{output}\"".to_string(),
            inputs: vec!["mp4".to_string(), "mov".to_string(), "mkv".to_string()],
            output: "mp4".to_string(),
        },

        // --- 5. Document Tools ---
        Converter {
            id: "office-to-pdf".to_string(),
            group: "Documents".to_string(),
            name: "Office to PDF".to_string(),
            description: "Convert Docs/Excel/PPT to PDF".to_string(),
            engine: "libreoffice".to_string(),
            command_template: "soffice --headless --convert-to pdf --outdir \"{output_dir}\" \"{input}\"".to_string(),
            inputs: vec!["docx".to_string(), "doc".to_string(), "xlsx".to_string(), "xls".to_string(), "pptx".to_string(), "ppt".to_string()],
            output: "pdf".to_string(),
        },
        Converter {
            id: "pdf-merge".to_string(),
            group: "Documents".to_string(),
            name: "Merge PDFs".to_string(),
            description: "Combine multiple PDFs into one".to_string(),
            engine: "imagemagick".to_string(), 
            command_template: "magick {input_files} \"{output}\"".to_string(),
            inputs: vec!["pdf".to_string()],
            output: "pdf".to_string(),
        },
    ]
}
