use std::{error::Error, path::PathBuf};

pub const HELP: &str = "MiiCraft [FILE.miic | FILE.ffsd]
  --export INPUT --glb OUTPUT.glb        Export the 3D head
  --export INPUT --render png [OUT.png]  Render a full-body PNG
  --export INPUT --miic OUTPUT.miic      Export validated character data
  --thumbnail INPUT OUTPUT.png SIZE      Generate a local thumbnail
  --install-desktop                      Register file types and thumbnails for this user
  --version";

pub struct Job {
    pub input: PathBuf,
    pub output: PathBuf,
    pub format: &'static str,
    pub size: u32,
}

pub fn export(args: &[String]) -> Result<Job, Box<dyn Error>> {
    let args: Vec<_> = args.iter().map(String::as_str).collect();
    let (input, output, format, size) = match args.as_slice() {
        ["--export", i, "--glb", o] => (i, PathBuf::from(o), "glb", 0),
        ["--export", i, "--miic", o] => (i, PathBuf::from(o), "miic", 0),
        ["--export", i, "--render", "png", o] => (i, PathBuf::from(o), "png", 0),
        ["--export", i, "--render", "png"] => (i, PathBuf::from(i).with_extension("png"), "png", 0),
        ["--thumbnail", i, o, size] => (
            i,
            PathBuf::from(o),
            "thumbnail",
            size.parse::<u32>()?.clamp(16, 1024),
        ),
        _ => return Err(HELP.into()),
    };
    Ok(Job {
        input: PathBuf::from(input),
        output,
        format,
        size,
    })
}
