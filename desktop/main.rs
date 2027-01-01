use gtk::{gio, prelude::*};
mod cli;
use gtk::glib;
use std::{
    borrow::Cow, cell::RefCell, error::Error, fs, io::Write, path::Path, process::Command, rc::Rc,
};
use webkit2gtk::{
    PermissionRequestExt, SettingsExt, UserMediaPermissionRequest, UserMediaPermissionRequestExt,
    WebViewExt,
};
use wry::{http::Response, WebContext, WebViewBuilder, WebViewBuilderExtUnix, WebViewExtUnix};

const HOME: &str = "miicraft://localhost/";

fn asset(root: &Path, path: &str) -> Response<Cow<'static, [u8]>> {
    let path = percent_encoding::percent_decode_str(path.trim_start_matches('/')).decode_utf8();
    let file = path.ok().and_then(|path| {
        let name = if path.is_empty() { "index.html" } else { &path };
        root.join(name).canonicalize().ok()
    });
    if let Some(file) = file.filter(|p| p.starts_with(root) && p.is_file()) {
        if let Ok(bytes) = fs::read(&file) {
            let mime = mime_guess::from_path(file).first_or_octet_stream();
            return Response::builder()
                .header("Content-Type", mime.as_ref())
                .body(Cow::Owned(bytes))
                .unwrap();
        }
    }
    Response::builder()
        .status(404)
        .body(Cow::Borrowed(&[][..]))
        .unwrap()
}

fn main() -> Result<(), Box<dyn Error>> {
    let args: Vec<String> = std::env::args().skip(1).collect();
    let first = args.first().map(String::as_str);
    if first == Some("--version") {
        println!("MiiCraft {}", env!("CARGO_PKG_VERSION"));
        return Ok(());
    }
    let installed = std::env::current_exe()?.with_file_name("../share/miicraft");
    let root = if installed.is_dir() {
        installed.canonicalize()?
    } else {
        Path::new(env!("CARGO_MANIFEST_DIR"))
            .join("public")
            .canonicalize()?
    };
    if first == Some("--help") {
        println!("{}", cli::HELP);
        return Ok(());
    }
    if first == Some("--install-desktop") {
        let exe = std::env::var_os("APPIMAGE")
            .map(Into::into)
            .unwrap_or(std::env::current_exe()?);
        let script = root.join("install-desktop.sh");
        let status = Command::new("bash")
            .arg(if script.exists() {
                script
            } else {
                root.join("../desktop/install-desktop.sh")
            })
            .arg(exe)
            .status()?;
        if !status.success() {
            return Err("Desktop integration failed".into());
        }
        return Ok(());
    }
    let job = match first {
        Some("--export" | "--thumbnail") => Some(cli::export(&args)?),
        Some(s) if s.starts_with('-') || args.len() > 1 => return Err(cli::HELP.into()),
        _ => None,
    };
    let input = job
        .as_ref()
        .map(|j| j.input.as_path())
        .or_else(|| first.map(Path::new));
    let mut init = format!("window.desktopVersion='{}';", env!("CARGO_PKG_VERSION"));
    if let Some(path) = input {
        let len = fs::metadata(path)?.len();
        if !(96..=4096).contains(&len) {
            return Err("Unexpected Mii file size".into());
        }
        init.push_str(&format!(
            "window.desktopInput='{}';",
            glib::base64_encode(&fs::read(path)?)
        ));
    }
    if job.is_some()
        && std::env::var_os("DISPLAY").is_none()
        && std::env::var_os("WAYLAND_DISPLAY").is_none()
    {
        let status = Command::new("xvfb-run")
            .arg("-a")
            .arg(std::env::current_exe()?)
            .args(&args)
            .status()
            .map_err(|e| format!("Headless export requires xvfb-run: {e}"))?;
        std::process::exit(status.code().unwrap_or(1));
    }
    let isolated = job.as_ref().map(|_| tempfile::tempdir()).transpose()?;
    let profile = dirs::data_dir()
        .ok_or("Cannot locate user data directory")?
        .join("miicraft");
    let profile = isolated
        .as_ref()
        .map(|d| d.path().to_owned())
        .unwrap_or(profile);
    fs::create_dir_all(&profile)?;
    gtk::glib::set_prgname(Some("miicraft"));
    gtk::glib::set_application_name("MiiCraft");
    gtk::init()?;
    let window = gtk::Window::builder()
        .title("MiiCraft")
        .default_width(1100)
        .default_height(740)
        .build();
    window.set_icon_from_file(root.join("miicraft.svg"))?;
    gtk::Window::set_default_icon_from_file(root.join("miicraft.svg"))?;
    let parent = window.clone();
    let mut context = WebContext::new(Some(profile.clone()));
    let url = job
        .as_ref()
        .map(|j| format!("{HOME}export.html?format={}&size={}", j.format, j.size))
        .unwrap_or_else(|| HOME.to_owned());
    let result = Rc::new(RefCell::new(Err(String::from("Export timed out"))));
    let outcome = result.clone();
    let export_mode = job.is_some();
    let camera_parent = window.clone();
    let view = WebViewBuilder::new_with_web_context(&mut context)
        .with_initialization_script(init)
        .with_ipc_handler(move |req| {
            if req.uri().scheme_str() != Some("miicraft") || req.uri().host() != Some("localhost") {
                return;
            }
            if let Some(job) = &job {
                if req.uri().path() != "/export.html" {
                    return;
                }
                *outcome.borrow_mut() = if let Some(data) = req.body().strip_prefix("result:") {
                    (|| -> Result<(), Box<dyn Error>> {
                        let bytes = glib::base64_decode(data);
                        if bytes.is_empty() {
                            return Err("Empty export".into());
                        }
                        let dir = job
                            .output
                            .parent()
                            .filter(|p| !p.as_os_str().is_empty())
                            .unwrap_or(Path::new("."));
                        let mut file = tempfile::NamedTempFile::new_in(dir)?;
                        file.write_all(&bytes)?;
                        file.persist(&job.output)?;
                        Ok(())
                    })()
                    .map_err(|e| e.to_string())
                } else {
                    Err(req.body().trim_start_matches("error:").to_owned())
                };
                gtk::main_quit();
            } else if req.body() == "open-data-folder" {
                let _ = gio::AppInfo::launch_default_for_uri(
                    &gio::File::for_path(&profile).uri(),
                    None::<&gio::AppLaunchContext>,
                );
            }
        })
        .with_custom_protocol("miicraft".into(), move |_, req| {
            asset(&root, req.uri().path())
        })
        .with_navigation_handler(move |url| {
            url.starts_with(HOME)
                || (!export_mode && (url.starts_with("blob:") || url.starts_with("data:")))
        })
        .with_new_window_req_handler(|url, _| {
            if url.starts_with("https://") || url.starts_with("mailto:") {
                let _ = gio::AppInfo::launch_default_for_uri(&url, None::<&gio::AppLaunchContext>);
            }
            wry::NewWindowResponse::Deny
        })
        .with_download_started_handler(move |_, path| {
            let chooser = gtk::FileChooserNative::new(
                Some("Export from MiiCraft"),
                Some(&parent),
                gtk::FileChooserAction::Save,
                Some("Save"),
                Some("Cancel"),
            );
            if let Some(name) = path.file_name() {
                chooser.set_current_name(&name.to_string_lossy());
            }
            chooser.set_do_overwrite_confirmation(true);
            if chooser.run() == gtk::ResponseType::Accept {
                if let Some(file) = chooser.filename() {
                    *path = file;
                    return true;
                }
            }
            false
        })
        .with_url(&url)
        .build_gtk(&window)?;
    if let Some(settings) = WebViewExt::settings(&view.webview()) {
        settings.set_enable_media_stream(!export_mode);
    }
    view.webview()
        .connect_permission_request(move |web, request| {
            let camera = request
                .downcast_ref::<UserMediaPermissionRequest>()
                .is_some_and(|r| r.is_for_video_device() && !r.is_for_audio_device());
            if camera && !export_mode && web.uri().is_some_and(|url| url == HOME) {
                let dialog = gtk::MessageDialog::new(
                    Some(&camera_parent),
                    gtk::DialogFlags::MODAL,
                    gtk::MessageType::Question,
                    gtk::ButtonsType::YesNo,
                    "Allow MiiCraft to use the camera to scan a QR code?",
                );
                let allow = dialog.run() == gtk::ResponseType::Yes;
                dialog.close();
                if allow {
                    request.allow();
                    return true;
                }
            }
            request.deny();
            true
        });
    window.connect_delete_event(|_, _| {
        gtk::main_quit();
        gtk::glib::Propagation::Proceed
    });
    if export_mode {
        glib::timeout_add_seconds_local_once(60, gtk::main_quit);
    } else {
        window.show_all();
    }
    gtk::main();
    if export_mode {
        result.borrow().clone()?;
    }
    Ok(())
}
