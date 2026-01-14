use tauri::AppHandle;
use serde::{Deserialize, Serialize};
use crate::registry::{self, Converter};
use tauri_plugin_shell::ShellExt;

#[derive(Debug, Serialize, Deserialize)]
pub struct Job {
    pub id: String,
    pub status: String, // "pending", "processing", "completed", "failed"
    pub inputs: Vec<String>,
    pub output_path: String,
    pub converter_id: String,
    pub error: Option<String>,
}

#[tauri::command]
pub async fn get_converters() -> Result<Vec<Converter>, String> {
    Ok(registry::get_default_registry())
}

#[tauri::command]
pub async fn start_job(
    app: AppHandle,
    _job_id: String,
    converter_id: String,
    inputs: Vec<String>,
    output_dir: String
) -> Result<String, String> {
    
    // 1. Find the converter
    let registry = registry::get_default_registry();
    let converter = registry.iter()
        .find(|c| c.id == converter_id)
        .ok_or_else(|| format!("Converter ID not found: {}", converter_id))?;

    // 2. Resolve template tokens
    
    // Determine output filename
    // If multiple inputs, use the first file's name + "merged" or similar?
    // For now, let's just take the first file's name.
    let first_input = inputs.first().ok_or("No input files provided")?;
    let file_stem = std::path::Path::new(first_input)
        .file_stem()
        .and_then(|s| s.to_str())
        .unwrap_or("output");
    
    let base_name = if inputs.len() > 1 {
        format!("{}-merged", file_stem)
    } else {
        file_stem.to_string()
    };

    let output_file = format!("{}\\{}.{}", output_dir, base_name, converter.output);

    // 3. Construct arguments
    
    // Join inputs for commands that take multiple inputs (like magick input1 input2 output)
    // Note: This simple join might need quotes around each file if strict.
    // The template logic below is still simplistic.
    let input_files_str = inputs.iter()
        .map(|p| format!("\"{}\"", p)) // Quote each path
        .collect::<Vec<_>>()
        .join(" ");

    // Handle single {input} vs {input_files}
    // For single-file converters running in batch, inputs has 1 element.
    let single_input = inputs.first().cloned().unwrap_or_default();

    let cmd_str = converter.command_template
        .replace("{input}", &single_input) // Fallback for single-input templates
        .replace("{input_files}", &input_files_str) // Forward for multi-input templates
        .replace("{output}", &output_file)
        .replace("{output_dir}", &output_dir)
        .replace("{filename}", &base_name);

    // Split validly
    let args: Vec<String> = shlex::split(&cmd_str)
        .ok_or("Failed to parse command template")?;
    
    if args.is_empty() {
        return Err("Command template is empty".to_string());
    }

    let program = &args[0];
    let final_args = &args[1..];

    // 4. Execute
    let shell = app.shell();
    let command = shell.command(program)
        .args(final_args);

    let output = command
        .output()
        .await
        .map_err(|e| format!("Failed to spawn {}: {}", program, e))?;

    if output.status.success() {
        Ok(format!("Conversion successful: {}", output_file))
    } else {
         let stderr = String::from_utf8_lossy(&output.stderr);
         Err(format!("{} failed: {}", program, stderr))
    }
}

#[tauri::command]
pub async fn cancel_job(_job_id: String) -> Result<(), String> {
    // TODO: Signal cancel to the running process
    Ok(())
}

#[tauri::command]
pub async fn get_job_history() -> Result<Vec<Job>, String> {
    // TODO: Return list from SQLite or JSON store
    Ok(vec![])
}

#[tauri::command]
pub async fn clear_job_history() -> Result<(), String> {
    // TODO: Wipe history
    Ok(())
}

#[tauri::command]
pub async fn open_folder(_path: String) -> Result<(), String> {
    // TODO: Use shell open
    Ok(())
}
